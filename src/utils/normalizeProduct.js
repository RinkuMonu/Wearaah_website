import { resolveImageUrl } from "./resolveImage";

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
    categoryLabel: categoryName,
    subCategory: String(subCategoryName).toLowerCase(),
    colors,
    sizes,
    isNewArrival: Boolean(p.isNewArrival),
    isTrending: Boolean(p.isTrending),
    isSoldOut: totalStock !== undefined ? totalStock <= 0 : Boolean(p.isSoldOut),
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
