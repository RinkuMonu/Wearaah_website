import React, { useEffect, useRef, useState } from "react";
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
import { fetchShopTheLookVideos } from "../../utils/shopTheLookService";
import { OUTFIT_LOOKS } from "../../data/outfitLooks";

export function TrendingVideoCard({ item }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const hasPlayableVideo = Boolean(item?.videoUrl) && !videoFailed;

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

  return (
    <div className="group relative aspect-[9/16] w-full overflow-hidden rounded-2xl bg-neutral-900 border border-neutral-200 shadow-sm">
      {hasPlayableVideo ? (
        <video
          ref={videoRef}
          src={item.videoUrl}
          poster={item.poster}
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <img
          src={item.poster || "/images/1.jpg"}
          alt={item.title || item.name || "Wearaah Look"}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.src = "/images/1.jpg";
          }}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      )}

      {/* Subtle Play / Pause Control (only when card has a playable video) */}
      {hasPlayableVideo && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Pause ${item.title} video` : `Play ${item.title} video`}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/55 hover:bg-black text-white backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer"
        >
          {isPlaying ? <FiPause size={13} /> : <FiPlay size={13} className="ml-0.5" />}
        </button>
      )}

      {/* Gradient Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

      {/* Category Overlay & Shop Now */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 flex flex-col items-start text-white">
        <span className="text-[10px] uppercase tracking-[0.2em] text-blue-200 font-medium mb-1">
          Outfit Inspiration
        </span>
        <h3 className="text-base sm:text-lg font-normal uppercase tracking-wider text-white">
          {item.title}
        </h3>
        <span className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black text-[11px] font-semibold uppercase tracking-wider">
          <span>Shop This Look</span>
          <FiArrowRight size={12} />
        </span>
      </div>

      <Link
        to={`/outfit/${item.id}`}
        state={{ look: item }}
        aria-label={`Shop the ${item.title} outfit`}
        className="absolute inset-0 z-10"
      />
    </div>
  );
}

export default function TrendingCategorie() {
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);
  const [videos, setVideos] = useState(OUTFIT_LOOKS);

  useEffect(() => {
    let cancelled = false;
    fetchShopTheLookVideos().then((res) => {
      if (cancelled) return;
      if (Array.isArray(res.videos) && res.videos.length > 0) {
        setVideos(res.videos);
      } else {
        setVideos(OUTFIT_LOOKS);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      id="shop-the-look"
      className="py-12 sm:py-16 bg-[#0B2868] border-b border-white/15 cv-auto"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-white/20">
          <div>
            <h2 className="text-xl sm:text-2xl font-normal text-white uppercase tracking-[0.14em]">
              SHOP THE LOOK
            </h2>
            <p className="text-xs text-white/75 tracking-wider mt-1 uppercase">
              Discover the complete outfit. Shop every piece.
            </p>
          </div>
          <Link
            to="/shop-the-look"
            className="text-xs font-normal uppercase tracking-[0.15em] text-white hover:text-blue-200 pb-0.5 border-b border-white/70 hover:border-white transition-all inline-flex items-center gap-1.5"
          >
            <span>View All</span>
            <FiArrowRight size={13} />
          </Link>
        </div>

        <div className="relative">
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
            loop={true}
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
            }}
          >
            {videos.map((item) => (
              <SwiperSlide key={item.id}>
                <TrendingVideoCard item={item} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
