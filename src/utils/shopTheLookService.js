import api, { getApiOrigin } from "../components/service/axios";
import { resolveImageUrl } from "./resolveImage";

const VIDEO_ENDPOINTS = ["/product/web/videos", "/admin/video/public"];

function resolveMediaUrl(rawPath) {
  if (!rawPath || typeof rawPath !== "string") return "";
  const trimmed = rawPath.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:")) {
    return trimmed;
  }
  const origin = getApiOrigin();
  return `${origin}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

function isVideoActiveAndApproved(item) {
  if (!item || typeof item !== "object") return false;
  if (item.isActive === false || item.active === false) return false;
  if (item.isApproved === false) return false;
  if (typeof item.status === "string") {
    const normalized = item.status.trim().toLowerCase();
    if (["inactive", "rejected", "pending", "draft", "deleted"].includes(normalized)) {
      return false;
    }
  }
  if (
    typeof item.approvalStatus === "string" &&
    ["rejected", "pending"].includes(item.approvalStatus.trim().toLowerCase())
  ) {
    return false;
  }
  return true;
}

export function normalizeShopTheLookVideo(raw) {
  if (!raw || typeof raw !== "object") return null;

  const id = String(raw._id || raw.id || "").trim();
  const rawVideo =
    raw.videoUrl ||
    raw.video ||
    raw.url ||
    raw.fileUrl ||
    raw.mediaUrl ||
    (Array.isArray(raw.videos) ? raw.videos[0] : "");
  const videoUrl = resolveMediaUrl(
    typeof rawVideo === "string" ? rawVideo : rawVideo?.url || rawVideo?.path || ""
  );

  if (!id || !videoUrl) return null;

  const rawPoster =
    raw.poster ||
    raw.thumbnail ||
    raw.thumbnailUrl ||
    raw.image ||
    raw.coverImage ||
    "";
  const poster = rawPoster ? resolveImageUrl(rawPoster, "") : "";

  const rawProducts = Array.isArray(raw.products)
    ? raw.products
    : Array.isArray(raw.linkedProducts)
    ? raw.linkedProducts
    : [];

  const productIds = Array.isArray(raw.productIds)
    ? raw.productIds.map((pid) => String(pid?._id || pid?.id || pid))
    : rawProducts.map((p) => String(p?._id || p?.id || p)).filter(Boolean);

  return {
    id,
    _id: id,
    title: raw.title || raw.name || raw.lookName || "Shop the Look",
    description: raw.description || raw.subtitle || "",
    videoUrl,
    poster,
    products: rawProducts,
    productIds,
    createdAt: raw.createdAt || raw.updatedAt || "",
  };
}

export async function fetchShopTheLookVideos() {
  const errors = [];

  for (const endpoint of VIDEO_ENDPOINTS) {
    try {
      const response = await api.get(endpoint);
      const payload = response?.data;
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.videos)
        ? payload.videos
        : Array.isArray(payload?.data?.videos)
        ? payload.data.videos
        : Array.isArray(payload?.data)
        ? payload.data
        : [];

      const normalized = list
        .filter(isVideoActiveAndApproved)
        .map(normalizeShopTheLookVideo)
        .filter(Boolean)
        .sort((a, b) => {
          const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tb - ta;
        });

      return {
        videos: normalized,
        endpoint,
        error: null,
      };
    } catch (err) {
      errors.push({
        endpoint,
        status: err?.response?.status ?? null,
        message:
          err?.response?.data?.message || err?.message || "Request failed",
      });
    }
  }

  return {
    videos: [],
    endpoint: null,
    error: errors[0] || { status: null, message: "Unable to load videos" },
    errors,
  };
}
