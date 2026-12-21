export const RECENTLY_VIEWED_STORAGE_KEY = "wearaah_recently_viewed_v1";
export const RECENTLY_VIEWED_UPDATED_EVENT = "wearaah-recently-viewed-updated";
export const MAX_RECENTLY_VIEWED = 10;

function isValidStoredProduct(item) {
  if (!item || typeof item !== "object") return false;
  const id = String(item.id || item._id || "").trim();
  if (!id) return false;
  if (!item.name || typeof item.name !== "string" || !item.name.trim()) return false;
  if (item.isActive === false || item.isDeleted === true) return false;
  return true;
}

function compactProductRecord(product) {
  const id = String(product._id || product.id || "").trim();
  const price = Number(product.price ?? product.startingPrice ?? 0);
  const originalPrice = Number(product.originalPrice ?? product.mrp ?? 0);
  const mrp = Number(product.mrp ?? product.originalPrice ?? 0);
  const discountPercent =
    product.discountPercent ||
    (originalPrice > price && price > 0
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0);

  const gallery = Array.isArray(product.gallery)
    ? product.gallery.filter((g) => typeof g === "string" && g.trim()).slice(0, 4)
    : [];
  const productImage = Array.isArray(product.productImage)
    ? product.productImage.filter((g) => typeof g === "string" && g.trim()).slice(0, 4)
    : typeof product.productImage === "string" && product.productImage.trim()
    ? [product.productImage]
    : [];

  return {
    id,
    _id: id,
    slug: product.slug || "",
    name: product.name.trim(),
    brand: product.brand || "Wearaah",
    categoryName: product.categoryName || product.category || "",
    price,
    startingPrice: price,
    originalPrice,
    mrp,
    discountPercent,
    front: product.front || product.image || gallery[0] || productImage[0] || "",
    back: product.back || gallery[1] || productImage[1] || "",
    image: product.image || product.front || gallery[0] || productImage[0] || "",
    images: gallery.length > 0 ? gallery : productImage,
    productImage,
    sizes: Array.isArray(product.sizes) ? product.sizes.slice(0, 8) : [],
    colors: Array.isArray(product.colors) ? product.colors.slice(0, 6) : [],
    isNewArrival: Boolean(product.isNewArrival),
    viewedAt: Date.now(),
  };
}

export function getRecentlyViewedProducts() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENTLY_VIEWED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set();
    const valid = [];
    for (const item of parsed) {
      if (!isValidStoredProduct(item)) continue;
      const id = String(item.id || item._id).trim();
      if (seen.has(id)) continue;
      seen.add(id);
      valid.push(item);
      if (valid.length >= MAX_RECENTLY_VIEWED) break;
    }
    return valid;
  } catch {
    return [];
  }
}

function persistList(list) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      RECENTLY_VIEWED_STORAGE_KEY,
      JSON.stringify(list)
    );
  } catch {
    // Ignore storage quota errors
  }
  window.dispatchEvent(new CustomEvent(RECENTLY_VIEWED_UPDATED_EVENT));
}

export function addRecentlyViewedProduct(product) {
  if (!isValidStoredProduct(product)) return getRecentlyViewedProducts();
  const entry = compactProductRecord(product);
  const existing = getRecentlyViewedProducts().filter(
    (item) => String(item.id || item._id) !== entry.id
  );
  const next = [entry, ...existing].slice(0, MAX_RECENTLY_VIEWED);
  persistList(next);
  return next;
}

export function clearRecentlyViewedProducts() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(RECENTLY_VIEWED_STORAGE_KEY);
  } catch {
    // Ignore
  }
  window.dispatchEvent(new CustomEvent(RECENTLY_VIEWED_UPDATED_EVENT));
}
