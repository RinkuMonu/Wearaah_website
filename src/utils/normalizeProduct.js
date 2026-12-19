import { resolveImageUrl } from "./resolveImage";

const CATEGORY_ALIAS_MAP = {
  shirt: "shirts",
  shirts: "shirts",
  "designer-shirt": "shirts",
  "designer-shirts": "shirts",
  "artisan-shirts": "shirts",
  "egyptian-cotton-shirts": "shirts",
  "t-shirt": "t-shirts",
  tshirt: "t-shirts",
  tshirts: "t-shirts",
  "t-shirts": "t-shirts",
  jean: "jeans",
  jeans: "jeans",
  denim: "jeans",
  "contemporary-denim": "jeans",
  short: "shorts",
  shorts: "shorts",
  hoodie: "hoodies-sweatshirts",
  hoodies: "hoodies-sweatshirts",
  sweatshirt: "hoodies-sweatshirts",
  sweatshirts: "hoodies-sweatshirts",
  "hoodies-sweatshirts": "hoodies-sweatshirts",
  blazer: "blazers",
  blazers: "blazers",
  "blazer-coat": "blazers",
  "blazer-and-coat": "blazers",
  "blazers-coats": "blazers",
  suit: "blazers",
  suits: "blazers",
  coat: "blazers",
  coats: "blazers",
  tuxedo: "blazers",
  tuxedos: "blazers",
  jacket: "jackets",
  jackets: "jackets",
  "formal pant": "formal-wear",
  "formal-pant": "formal-wear",
  "formal-wear": "formal-wear",
  formal: "formal-wear",
  formals: "formal-wear",
  trouser: "trousers",
  trousers: "trousers",
  chinos: "trousers",
  "track pant & joggers": "joggers",
  "track-pant-and-joggers": "joggers",
  "track-pants": "joggers",
  trackpants: "joggers",
  jogger: "joggers",
  joggers: "joggers",
  "cargo pant": "cargo",
  "cargo-pant": "cargo",
  cargo: "cargo",
  cargos: "cargo",
  sweater: "sweaters",
  sweaters: "sweaters",
  "flat-knits": "sweaters",
  flatknits: "sweaters",
};

/**
 * Resolves a product's strict canonical category ID based on explicit garment
 * nouns in the product name (catching mis-tagged DB entries like jeans tagged
 * as shorts/blazer/jacket) and normalized category/subcategory slugs.
 */
export function resolveCanonicalCategory(rawCategory = "", rawSubCategory = "", productName = "") {
  const name = String(productName || "").toLowerCase();
  const cat = String(rawCategory || "").trim().toLowerCase();
  const sub = String(rawSubCategory || "").trim().toLowerCase();

  // 1. Explicit garment noun checks on product name prevent cross-category leaks
  if (/\b(t-shirt|t-\s*shirt|tshirt|tshirts)\b/.test(name)) return "t-shirts";
  if (/\b(shorts|bermuda)\b/.test(name)) return "shorts";
  if (/\b(hoodie|hoodies|sweatshirt|sweatshirts)\b/.test(name)) return "hoodies-sweatshirts";
  if (/\b(blazer|blazers|tuxedo|tuxedos)\b/.test(name)) return "blazers";
  if (/\b(jacket|jackets|parka|shacket)\b/.test(name)) return "jackets";
  if (/\b(track\s*pant|track\s*pants|track\s*trouser|track\s*trousers|jogger|joggers)\b/.test(name)) {
    return "joggers";
  }
  if (/\b(jeans)\b/.test(name)) return "jeans";
  if (/\b(cargo\s*pant|cargo\s*pants)\b/.test(name)) return "cargo";
  if (/\b(formal\s*pant|formal\s*pants|formal\s*trouser|formal\s*trousers)\b/.test(name)) {
    return "formal-wear";
  }
  if (/\b(shirt|shirts)\b/.test(name) && !/\b(t-shirt|t-\s*shirt|tshirt|sweatshirt)\b/.test(name)) {
    return "shirts";
  }

  // 2. Fallback to normalized backend category or subcategory
  if (CATEGORY_ALIAS_MAP[cat]) return CATEGORY_ALIAS_MAP[cat];
  if (CATEGORY_ALIAS_MAP[sub]) return CATEGORY_ALIAS_MAP[sub];
  return cat || sub || "";
}

/**
 * Normalizes a live backend product object into the UI product card shape.
 * Returns null if the input is falsy or has no valid identifier.
 */
export function normalizeBackendProduct(p) {
  if (!p) return null;
  const id = p._id || p.id;
  if (!id) return null;

  const defaultCv =
    Array.isArray(p.colorVariants) && p.colorVariants.length > 0
      ? p.colorVariants.find((c) => c.isDefault) || p.colorVariants[0]
      : null;

  const cvImages = (defaultCv?.images || [])
    .slice()
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((img) => img?.url || img)
    .filter(Boolean);

  const productImages = Array.isArray(p.productImage)
    ? p.productImage
    : p.productImage
    ? [p.productImage]
    : Array.isArray(p.images)
    ? p.images
    : [];

  const rawFront =
    cvImages[0] ||
    productImages[0] ||
    p.front ||
    p.image ||
    "";
  const rawBack =
    cvImages[1] ||
    productImages[1] ||
    p.back ||
    "";

  const front = rawFront ? resolveImageUrl(rawFront, "") : "";
  const back = rawBack ? resolveImageUrl(rawBack, front) : front;

  const price = Number(p.startingPrice ?? p.sellingPrice ?? p.price ?? 0);
  const originalPrice = Number(p.mrp ?? p.originalPrice ?? price);
  const discountPercent =
    originalPrice > price && price > 0
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : Number(p.discountPercent || 0);

  const categoryName =
    typeof p.categoryId === "object"
      ? p.categoryId?.name || p.categoryId?.slug
      : p.category?.name || p.category || p.categoryLabel || "";

  const subCategoryName =
    typeof p.subCategoryId === "object"
      ? p.subCategoryId?.name || p.subCategoryId?.slug
      : p.subCategory?.name || p.subCategory || "";

  const colors = Array.isArray(p.colorVariants) && p.colorVariants.length > 0
    ? p.colorVariants.map((cv) => cv.colorName).filter(Boolean)
    : Array.isArray(p.colors) && p.colors.length > 0
    ? p.colors
    : [];

  const sizes = Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : [];

  const totalStock =
    typeof p.stock === "number"
      ? p.stock
      : Array.isArray(p.variants) && p.variants.length > 0
      ? p.variants.reduce((sum, v) => sum + Number(v.stock || 0), 0)
      : undefined;

  return {
    ...p,
    id: String(id),
    _id: String(id),
    slug:
      p.slug ||
      String(p.name || p.title || id)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-"),
    name: p.name || p.title || "",
    brand:
      typeof p.brandId === "object"
        ? p.brandId?.name || "Wearaah"
        : typeof p.brand === "object"
        ? p.brand?.name || "Wearaah"
        : p.brand || "Wearaah",
    price,
    originalPrice,
    discountPercent,
    front,
    back,
    category: String(categoryName).toLowerCase(),
    canonicalCategory: resolveCanonicalCategory(
      categoryName,
      subCategoryName,
      p.name || p.title || ""
    ),
    categoryLabel: categoryName,
    subCategory: String(subCategoryName).toLowerCase(),
    colors,
    sizes,
    ...(totalStock !== undefined ? { stock: totalStock } : {}),
    isNewArrival: Boolean(p.isNewArrival),
    isTrending: Boolean(p.isTrending),
    isSoldOut: false,
  };
}

/**
 * Collects and deduplicates all live products from Redux `state.products.products`.
 */
export function getAllReduxProducts(reduxProductsState = {}) {
  const map = new Map();
  Object.values(reduxProductsState || {}).forEach((list) => {
    if (!Array.isArray(list)) return;
    list.forEach((raw) => {
      const normalized = normalizeBackendProduct(raw);
      if (normalized && !map.has(normalized.id)) {
        map.set(normalized.id, normalized);
      }
    });
  });
  return [...map.values()];
}

/**
 * Returns true if at least one live product belongs to the given subcategory.
 */
export function hasProductsForSubCategory(liveProducts = [], cat = {}) {
  if (!Array.isArray(liveProducts) || liveProducts.length === 0 || !cat) return false;
  const catId = String(cat._id || cat.id || "");
  const catName = String(cat.name || "").trim().toLowerCase();
  const catSlug = String(cat.slug || "").trim().toLowerCase();

  return liveProducts.some((p) => {
    const pSubId = String(p.subCategoryId?._id || p.subCategoryId || "");
    const pSub = String(p.subCategory || "").trim().toLowerCase();
    const pCat = String(p.category || "").trim().toLowerCase();
    return (
      (catId && pSubId === catId) ||
      (catName && (pSub === catName || pCat === catName)) ||
      (catSlug && (pSub === catSlug || pCat === catSlug))
    );
  });
}

/**
 * Returns true if at least one live product belongs to the given top-level category.
 */
export function hasProductsForCategory(liveProducts = [], cat = {}) {
  if (!Array.isArray(liveProducts) || liveProducts.length === 0 || !cat) return false;
  const catId = String(cat._id || cat.id || "");
  const catName = String(cat.name || "").trim().toLowerCase();
  const catSlug = String(cat.slug || "").trim().toLowerCase();

  return liveProducts.some((p) => {
    const pCatId = String(p.categoryId?._id || p.categoryId || "");
    const pCat = String(p.category || "").trim().toLowerCase();
    return (
      (catId && pCatId === catId) ||
      (catName && pCat === catName) ||
      (catSlug && pCat === catSlug)
    );
  });
}
