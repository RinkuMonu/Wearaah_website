import { getApiOrigin } from "../components/service/axios";

// Centralized Image Resolver & Fallback Utility for Wearaah
export const DEFAULT_PRODUCT_IMAGES = [
  "/images/1.jpg",
  "/images/jeans.jpg",
  "/images/shirt1.jpg",
  "/images/10.webp",
  "/images/11.webp",
  "/images/21.webp",
  "/images/tee1.jpg",
  "/images/polo.webp",
  "/images/plain.webp",
  "/images/cargopants.webp",
];

export function resolveImageUrl(rawPath, fallback = "/images/1.jpg") {
  if (!rawPath || typeof rawPath !== "string") {
    return fallback;
  }

  let cleaned = rawPath.trim().replace(/\\/g, "/");
  const apiOrigin = getApiOrigin();

  // Fix erroneous /api/uploads/ or localhost URLs to use the active API origin
  cleaned = cleaned.replace(/^https?:\/\/localhost:\d+\/api\/uploads\//i, "/uploads/");
  cleaned = cleaned.replace(/^https?:\/\/localhost:\d+\/uploads\//i, "/uploads/");
  cleaned = cleaned.replace(/^https?:\/\/api\.wearaah\.com\/api\/uploads\//i, "/uploads/");

  // Already a full external valid http URL (e.g. CDN, S3, or api.wearaah.com/uploads)
  if (cleaned.startsWith("http://") || cleaned.startsWith("https://")) {
    return cleaned;
  }

  // Relative uploads -> serve from active backend API origin
  if (cleaned.startsWith("/uploads/") || cleaned.startsWith("uploads/")) {
    const uploadPath = cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
    return apiOrigin ? `${apiOrigin}${uploadPath}` : uploadPath;
  }

  // Images folder
  if (cleaned.startsWith("/images/") || cleaned.startsWith("images/")) {
    return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  }

  if (cleaned.startsWith("/image/") || cleaned.startsWith("image/")) {
    return `/${cleaned.replace(/^\/?image\//, "images/")}`;
  }

  // Logo folder
  if (cleaned.startsWith("/logo/") || cleaned.startsWith("logo/")) {
    return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
  }

  // If path is just a filename that looks like an upload (e.g. "177...webp")
  if (/^\d+-[^/]+$/i.test(cleaned)) {
    return apiOrigin ? `${apiOrigin}/uploads/${cleaned}` : `/uploads/${cleaned}`;
  }

  // Any other leading slash
  if (cleaned.startsWith("/")) {
    return cleaned;
  }

  return `/${cleaned}`;
}

export function handleImageFallback(e, fallback = "/images/placeholder.png") {
  const current = e.currentTarget;
  const src = current.getAttribute("src") || current.src || "";
  if (!current.dataset.liveUploadTried && /\/uploads\//i.test(src)) {
    current.dataset.liveUploadTried = "true";
    const uploadPath = src.slice(src.toLowerCase().indexOf("/uploads/"));
    const liveUrl = `https://api.wearaah.com${uploadPath}`;
    if (current.src !== liveUrl) {
      current.src = liveUrl;
      return;
    }
  }
  if (!current.dataset.hasFailed) {
    current.dataset.hasFailed = "true";
    current.src = fallback;
  }
}

