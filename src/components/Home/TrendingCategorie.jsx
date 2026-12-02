import React, { useRef, useState } from "react";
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

// Vertical (9:16) fashion video items sourced from public/video/
export const TRENDING_VIDEO_CATEGORIES = [
  {
    id: "tv-jeans",
    name: "Jeans",
    subtitle: "Denim Essentials",
    to: "/mens?category=jeans",
    poster: "/images/jeans.jpg",
    videoSrc: "/video/jeans-video.mp4.mp4",
  },
  {
    id: "tv-tshirts",
    name: "T-Shirts",
    subtitle: "Relaxed & Crew Fits",
    to: "/mens?category=t-shirts",
    poster: "/images/tee1.jpg",
    videoSrc: "/video/tshirt-video.mp4.mp4",
  },
  {
    id: "tv-formal",
    name: "Formal Wear",
    subtitle: "Tailored Silhouettes",
    to: "/mens?category=formal-wear",
    poster: "/images/3.jpg",
    videoSrc: "/video/formal-video.mp4",
  },
  {
    id: "tv-sweaters",
    name: "Sweaters",
    subtitle: "Fine Knitwear",
    to: "/mens?category=sweaters",
    poster: "/images/1.jpg",
    videoSrc: "/video/sweater-video.mp4",
  },
];

function TrendingVideoCard({ item }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);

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
      {item.videoSrc ? (
        <video
          ref={videoRef}
          src={item.videoSrc}
          poster={item.poster}
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
      ) : (
        <img
          src={item.poster}
          alt={item.name}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.src = "/images/1.jpg";
          }}
          className={`w-full h-full object-cover transition-transform duration-[4000ms] ease-out ${
            isPlaying ? "scale-105 group-hover:scale-110" : "scale-100"
          }`}
        />
      )}

      {/* Subtle Play / Pause Control */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? `Pause ${item.name} video` : `Play ${item.name} video`}
        className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-black/55 hover:bg-black text-white backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer"
      >
        {isPlaying ? <FiPause size={13} /> : <FiPlay size={13} className="ml-0.5" />}
      </button>

      {/* Gradient Overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

      {/* Category Overlay & Shop Now */}
      <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 flex flex-col items-start text-white">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#ED1C24] font-medium mb-1">
          {item.subtitle}
        </span>
        <h3 className="text-base sm:text-lg font-normal uppercase tracking-wider text-white">
          {item.name}
        </h3>
        <Link
          to={item.to}
          className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black hover:bg-[#08266B] hover:text-white text-[11px] font-semibold uppercase tracking-wider transition-colors"
        >
          <span>Shop Now</span>
          <FiArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}

export default function TrendingCategorie() {
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-neutral-100 cv-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-8 pb-3 border-b border-neutral-200">
          <div>
            <h2 className="text-xl sm:text-2xl font-normal text-neutral-900 uppercase tracking-[0.14em]">
              Trending Categories
            </h2>
            <p className="text-xs text-neutral-400 tracking-wider mt-1 uppercase">
              Latest trends you love
            </p>
          </div>
          <Link
            to="/mens"
            className="text-xs font-normal uppercase tracking-[0.15em] text-neutral-900 hover:text-[#ED1C24] pb-0.5 border-b border-neutral-900 hover:border-[#ED1C24] transition-all inline-flex items-center gap-1.5"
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
            {TRENDING_VIDEO_CATEGORIES.map((item) => (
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
