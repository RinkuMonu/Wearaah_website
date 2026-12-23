import React, { useEffect, useState } from "react";
import api, { getApiOrigin } from "../service/axios";

/**
 * Maps storefront category slugs/IDs/labels to exact backend `clothingItem` values.
 */
export const CATEGORY_TO_CLOTHING_ITEM = {
  jeans: "Jeans",
  jean: "Jeans",
  denim: "Jeans",
  "contemporary-denim": "Jeans",

  shirts: "Shirt",
  shirt: "Shirt",
  "designer-shirt": "Shirt",
  "designer-shirts": "Shirt",
  "artisan-shirts": "Shirt",
  "egyptian-cotton-shirts": "Shirt",

  "t-shirts": "T-Shirt",
  "t-shirt": "T-Shirt",
  tshirts: "T-Shirt",
  tshirt: "T-Shirt",

  "formal-wear": "Formal Pant",
  "formal-pant": "Formal Pant",
  "formal pant": "Formal Pant",
  "formal-pants": "Formal Pant",
  formal: "Formal Pant",
  formals: "Formal Pant",
  trousers: "Formal Pant",
  trouser: "Formal Pant",
  chinos: "Formal Pant",

  blazers: "Blazer",
  blazer: "Blazer",
  suits: "Blazer",
  suit: "Blazer",

  jackets: "Jacket",
  jacket: "Jacket",

  joggers: "Track Pant & Joggers",
  jogger: "Track Pant & Joggers",
  "track-pants": "Track Pant & Joggers",
  trackpants: "Track Pant & Joggers",
  "track-pant-and-joggers": "Track Pant & Joggers",
  "track pant & joggers": "Track Pant & Joggers",
  "track-pants-and-joggers": "Track Pant & Joggers",
  lowers: "Track Pant & Joggers",

  cargo: "Cargo Pant",
  cargos: "Cargo Pant",
  "cargo-pant": "Cargo Pant",
  "cargo pant": "Cargo Pant",
  "cargo-pants": "Cargo Pant",
};

export function resolveClothingItemParam(rawCategory) {
  if (!rawCategory || typeof rawCategory !== "string") return "";
  const normalized = rawCategory.toLowerCase().trim();
  if (!normalized || normalized === "all") return "";
  return CATEGORY_TO_CLOTHING_ITEM[normalized] || "";
}

function resolveMediaUrl(raw) {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) return trimmed;
  const origin = getApiOrigin();
  return `${origin}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

function extractMatchingCategoryVideo(data, expectedClothingItem) {
  const candidates = [];
  if (Array.isArray(data?.banners)) {
    candidates.push(...data.banners);
  }
  if (data?.banner && typeof data.banner === "object") {
    candidates.push(data.banner);
  }
  if (data?.video && typeof data.video === "object") {
    candidates.push(data.video);
  }
  if (Array.isArray(data?.videos)) {
    candidates.push(...data.videos);
  }
  if (Array.isArray(data?.data)) {
    candidates.push(...data.data);
  } else if (data?.data && typeof data.data === "object") {
    candidates.push(data.data);
  }

  for (const item of candidates) {
    if (!item || item.isActive === false) continue;
    if (
      item.clothingItem &&
      String(item.clothingItem).trim().toLowerCase() !==
        expectedClothingItem.toLowerCase()
    ) {
      continue;
    }
    const videoUrl = resolveMediaUrl(item.videoUrl || item.url || "");
    if (!videoUrl) continue;
    return {
      title: String(item.title || "").trim(),
      subtitle: String(item.subtitle || "").trim(),
      clothingItem: String(item.clothingItem || expectedClothingItem).trim(),
      videoUrl,
      posterUrl: resolveMediaUrl(item.posterUrl || item.poster || ""),
    };
  }
  return null;
}

// Per-clothingItem cache & in-flight request deduplication
const categoryVideoCache = new Map();
const inFlightRequests = new Map();

async function fetchCategoryVideoCached(clothingItem) {
  if (categoryVideoCache.has(clothingItem)) {
    return categoryVideoCache.get(clothingItem);
  }
  if (inFlightRequests.has(clothingItem)) {
    return inFlightRequests.get(clothingItem);
  }

  const req = api
    .get("/banner-videos/category", { params: { clothingItem } })
    .then(({ data }) => {
      const matched = extractMatchingCategoryVideo(data, clothingItem);
      categoryVideoCache.set(clothingItem, matched);
      return matched;
    })
    .catch(() => null)
    .finally(() => {
      inFlightRequests.delete(clothingItem);
    });

  inFlightRequests.set(clothingItem, req);
  return req;
}

export default function CategoryBannerVideo({ category, className = "" }) {
  const clothingItem = resolveClothingItemParam(category);
  const [videoData, setVideoData] = useState(() =>
    clothingItem && categoryVideoCache.has(clothingItem)
      ? categoryVideoCache.get(clothingItem)
      : null
  );
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setHasError(false);
    setIsReady(false);

    if (!clothingItem) {
      setVideoData(null);
      return undefined;
    }

    if (categoryVideoCache.has(clothingItem)) {
      setVideoData(categoryVideoCache.get(clothingItem));
      return undefined;
    }

    fetchCategoryVideoCached(clothingItem).then((matched) => {
      if (!cancelled) {
        setVideoData(matched);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [clothingItem]);

  // Fallback: render nothing if no active video exists or playback fails
  if (!clothingItem || !videoData?.videoUrl || hasError) {
    return null;
  }

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#14161A] aspect-[16/7] sm:aspect-[21/7] min-h-[190px] max-h-[380px] mb-6 ${className}`}
    >
      <video
        key={videoData.videoUrl}
        src={videoData.videoUrl}
        poster={videoData.posterUrl || undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        disablePictureInPicture
        onLoadedData={() => setIsReady(true)}
        onCanPlay={() => setIsReady(true)}
        onError={() => setHasError(true)}
        className="w-full h-full object-cover object-center opacity-100"
      />

      {(videoData.title || videoData.subtitle) && (
        <>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-4 left-5 sm:bottom-6 sm:left-8 right-5 text-white z-10">
            {videoData.subtitle && (
              <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.22em] text-white/80">
                {videoData.subtitle}
              </p>
            )}
            {videoData.title && (
              <p className="mt-1 font-serif text-xl sm:text-3xl font-normal text-white tracking-tight">
                {videoData.title}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
