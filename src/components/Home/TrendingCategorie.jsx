import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Link } from "react-router-dom";
import {
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiPause,
  FiPlay,
} from "react-icons/fi";
import { OUTFIT_LOOKS } from "../../data/outfitLooks";
import api from "../service/axios";
import {
  resolveImageUrl,
  DEFAULT_PLACEHOLDER_LOGO,
} from "../../utils/resolveImage";

export function normalizeVideoLook(item) {
  if (!item) return null;
  const rawVideoUrl =
    item.videoUrl || item.productVideo?.url || item.video?.url || "";
  const cvImg = item.colorVariants?.[0]?.images?.[0];
  const fallbackImg =
    (typeof cvImg === "string" ? cvImg : cvImg?.url) ||
    (Array.isArray(item.productImage)
      ? item.productImage[0]
      : item.productImage) ||
    "";
  const rawPoster =
    item.poster ||
    item.productVideo?.thumbnail ||
    item.thumbnail ||
    fallbackImg ||
    "";
  const resolvedVideo = rawVideoUrl ? resolveImageUrl(rawVideoUrl, "") : "";
  const resolvedPoster = rawPoster ? resolveImageUrl(rawPoster, "") : "";
  const comboId = item.comboId || null;
  const productId =
    item.productId || (item.productVideo ? item._id || item.id : null) || null;
  const targetUrl =
    item.targetUrl ||
    (comboId
      ? `/combo/${comboId}`
      : productId
      ? `/product/${productId}`
      : `/outfit/${item.id}`);

  return {
    ...item,
    id: String(item.id || item._id || productId || ""),
    title: item.title || item.name || "Wearaah Look",
    name: item.name || item.title || "Wearaah Look",
    videoUrl: resolvedVideo,
    poster: resolvedPoster,
    comboId,
    productId,
    targetUrl,
  };
}

export async function fetchPublicLooks() {
  try {
    const res = await api.get("/videos");
    const list = Array.isArray(res?.data?.videos)
      ? res.data.videos
          .map(normalizeVideoLook)
          .filter((v) => v && v.videoUrl)
      : [];
    if (list.length > 0) return list;
  } catch {
    // Fallback to /product/web scan when /videos is unavailable
  }

  try {
    const [p1, p2] = await Promise.all([
      api.get("/product/web", { params: { page: 1, limit: 50 } }),
      api.get("/product/web", { params: { page: 2, limit: 50 } }),
    ]);
    const all = [
      ...(p1?.data?.products || []),
      ...(p2?.data?.products || []),
    ];
    const fromProducts = all
      .filter((p) => p?.productVideo?.url)
      .map((p) => {
        const cvImg = p.colorVariants?.[0]?.images?.[0];
        const poster =
          (typeof cvImg === "string" ? cvImg : cvImg?.url) ||
          (Array.isArray(p.productImage) ? p.productImage[0] : p.productImage) ||
          "";
        return normalizeVideoLook({
          _id: p._id,
          id: p._id,
          productId: p._id,
          title: p.name,
          name: p.name,
          description: p.description || "",
          videoUrl: p.productVideo.url,
          poster,
          targetUrl: `/product/${p._id}`,
        });
      })
      .filter(Boolean);
    if (fromProducts.length > 0) return fromProducts;
  } catch {
    // Ignore and use static fallback
  }

  return OUTFIT_LOOKS.map(normalizeVideoLook);
}

export function TrendingVideoCard({ item }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [liveTried, setLiveTried] = useState(false);
  const [currentVideoSrc, setCurrentVideoSrc] = useState(item.videoUrl || "");

  useEffect(() => {
    setCurrentVideoSrc(item.videoUrl || "");
    setVideoFailed(false);
    setPosterFailed(false);
    setLiveTried(false);
  }, [item.videoUrl]);

  // Pause offscreen videos automatically to save CPU/GPU & bandwidth
  useEffect(() => {
    const el = videoRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!el) return;
        if (entry.isIntersecting && isPlaying) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isPlaying, currentVideoSrc]);

  const targetUrl =
    item.targetUrl ||
    (item.comboId
      ? `/combo/${item.comboId}`
      : item.productId
      ? `/product/${item.productId}`
      : `/outfit/${item.id}`);

  const handleVideoError = () => {
    if (!liveTried && /\/uploads\//i.test(currentVideoSrc)) {
      setLiveTried(true);
      const uploadPath = currentVideoSrc.slice(
        currentVideoSrc.toLowerCase().indexOf("/uploads/")
      );
      const liveUrl = `https://api.wearaah.com${uploadPath}`;
      if (currentVideoSrc !== liveUrl) {
        setCurrentVideoSrc(liveUrl);
        return;
      }
    }
    setVideoFailed(true);
    setIsPlaying(false);
  };

  const togglePlay = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const nextState = !isPlaying;
    setIsPlaying(nextState);

    if (videoRef.current) {
      if (nextState) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  };

  const showWatermark = !currentVideoSrc || videoFailed;

  return (
    <div className="group relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#102A55] via-[#0A1D3D] to-neutral-900 border border-neutral-200 shadow-sm transition-all duration-400 hover:shadow-xl hover:-translate-y-1">
      {!showWatermark ? (
        <video
          ref={videoRef}
          src={currentVideoSrc}
          poster={item.poster && !posterFailed ? item.poster : undefined}
          preload="metadata"
          autoPlay
          muted
          loop
          playsInline
          onError={handleVideoError}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="relative w-full h-full flex items-center justify-center">
          {item.poster && !posterFailed && (
            <img
              src={item.poster}
              alt={item.title}
              loading="lazy"
              decoding="async"
              onError={() => setPosterFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover transition-transform duration-[4000ms] ease-out ${
                isPlaying ? "scale-105 group-hover:scale-110" : "scale-100"
              }`}
            />
          )}
          {/* Transparent Wearaah Logo Watermark */}
          <div className="relative z-[1] flex flex-col items-center justify-center px-8">
            <img
              src={DEFAULT_PLACEHOLDER_LOGO}
              alt="Wearaah"
              className="w-40 sm:w-48 opacity-35 drop-shadow-md pointer-events-none select-none"
            />
          </div>
        </div>
      )}

      {/* Subtle Play / Pause Control (only when video is active) */}
      {!showWatermark && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Pause ${item.title} video` : `Play ${item.title} video`}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/55 hover:bg-black text-white backdrop-blur-xs flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
        >
          {isPlaying ? <FiPause size={13} /> : <FiPlay size={13} className="ml-0.5" />}
        </button>
      )}

      {/* Combo Badge if linked */}
      {item.comboId && (
        <span className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-[#102A55]/90 text-white text-[10px] font-semibold uppercase tracking-wider">
          Combo
        </span>
      )}

      {/* Gradient Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

      {/* Title Overlay & CTA */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 flex flex-col items-start text-white">
        <span className="text-[10px] uppercase tracking-[0.2em] text-blue-200 font-medium mb-1">
          {item.comboName ? item.comboName : "Outfit Inspiration"}
        </span>
        <h3 className="text-base sm:text-lg font-normal uppercase tracking-wider text-white line-clamp-2">
          {item.title}
        </h3>
        <span className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black text-[11px] font-semibold uppercase tracking-wider">
          <span>{item.comboId ? "View Combo" : "Shop This Look"}</span>
          <FiArrowRight size={12} />
        </span>
      </div>

      <Link
        to={targetUrl}
        state={{ look: item }}
        aria-label={`Shop ${item.title}`}
        className="absolute inset-0 z-10"
      />
    </div>
  );
}

export default function TrendingCategorie() {
  const prefersReducedMotion = useReducedMotion();
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);
  const [looks, setLooks] = useState(OUTFIT_LOOKS.map(normalizeVideoLook));

  useEffect(() => {
    let cancelled = false;
    fetchPublicLooks().then((list) => {
      if (!cancelled && Array.isArray(list) && list.length > 0) {
        setLooks(list);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="shop-the-look"
      className="py-12 sm:py-16 bg-[#F7F6F2] border-b border-[#EAEAEA] cv-auto"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-[#EAEAEA]">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium text-[#102A55] uppercase tracking-[0.14em]">
              SHOP THE LOOK
            </h2>
            <p className="text-xs text-[#475569] tracking-wider mt-1 uppercase">
              Discover the complete outfit. Shop every piece.
            </p>
          </div>
          <Link
            to="/shop-the-look"
            className="text-xs font-medium uppercase tracking-[0.15em] text-[#102A55] hover:text-[#0A1D3D] pb-0.5 border-b border-[#102A55]/40 hover:border-[#102A55] transition-all inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          {/* Left Arrow */}
          <button
            ref={setPrevEl}
            type="button"
            aria-label="Previous trending videos"
            className="hidden sm:flex absolute left-2 lg:-left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-black text-black hover:text-white border border-neutral-200 shadow-md items-center justify-center transition-colors cursor-pointer"
          >
            <FiChevronLeft size={20} />
          </button>

          {/* Right Arrow */}
          <button
            ref={setNextEl}
            type="button"
            aria-label="Next trending videos"
            className="hidden sm:flex absolute right-2 lg:-right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-black text-black hover:text-white border border-neutral-200 shadow-md items-center justify-center transition-colors cursor-pointer"
          >
            <FiChevronRight size={20} />
          </button>

          <Swiper
            slidesPerView={3}
            spaceBetween={24}
            loop={looks.length > 3}
            grabCursor={true}
            autoplay={{
              delay: 4500,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            navigation={{
              prevEl,
              nextEl,
            }}
            pagination={{ clickable: true }}
            modules={[Autoplay, Navigation, Pagination]}
            className="mySwiper !pb-12"
            breakpoints={{
              0: { slidesPerView: 1.25, spaceBetween: 14 },
              640: { slidesPerView: 2.15, spaceBetween: 18 },
              1024: { slidesPerView: 3, spaceBetween: 24 },
              1280: { slidesPerView: 4, spaceBetween: 24 },
            }}
          >
            {looks.map((item) => (
              <SwiperSlide key={item.id}>
                <TrendingVideoCard item={item} />
              </SwiperSlide>
            ))}
          </Swiper>
        </motion.div>
      </div>
    </section>
  );
}
