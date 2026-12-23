import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import api, { getApiOrigin } from "../service/axios";

const DEFAULT_POSTER_SRC = "/images/15.jpg";

function resolveMediaUrl(raw) {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) return trimmed;
  const origin = getApiOrigin();
  return `${origin}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

function extractActiveVideo(data) {
  const candidates = [];
  if (data?.video && typeof data.video === "object") {
    candidates.push(data.video);
  }
  if (Array.isArray(data?.videos)) {
    candidates.push(...data.videos);
  }

  for (const item of candidates) {
    if (!item || item.isActive === false) continue;
    const videoUrl = resolveMediaUrl(item.videoUrl || item.url || "");
    if (!videoUrl) continue;
    return {
      title: String(item.title || "").trim(),
      subtitle: String(item.subtitle || "").trim(),
      ctaText: String(item.ctaText || "").trim(),
      ctaLink: String(item.ctaLink || "").trim(),
      videoUrl,
      posterUrl: resolveMediaUrl(item.posterUrl || item.poster || ""),
    };
  }
  return null;
}

export default function CampaignVideoSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const [bannerVideo, setBannerVideo] = useState(null);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [autoplayFailed, setAutoplayFailed] = useState(false);

  // Fetch active homepage banner video from backend API
  useEffect(() => {
    let cancelled = false;
    api
      .get("/banner-videos/active")
      .then(({ data }) => {
        if (cancelled) return;
        const active = extractActiveVideo(data);
        setBannerVideo(active);
        setIsVideoReady(false);
        setAutoplayFailed(false);
      })
      .catch(() => {
        if (!cancelled) setBannerVideo(null);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Lazy-load video near viewport & pause when scrolled out of view
  useEffect(() => {
    if (!bannerVideo?.videoUrl) return undefined;
    const sectionEl = sectionRef.current;
    if (!sectionEl || typeof IntersectionObserver === "undefined") {
      setShouldLoadVideo(true);
      return undefined;
    }

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoadVideo(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: "320px 0px" }
    );
    loadObserver.observe(sectionEl);

    const playObserver = new IntersectionObserver(
      (entries) => {
        const video = videoRef.current;
        if (!video) return;
        if (entries[0]?.isIntersecting) {
          if (video.paused) {
            const p = video.play();
            if (p && typeof p.catch === "function") {
              p.catch(() => setAutoplayFailed(true));
            }
          }
        } else if (!video.paused) {
          video.pause();
        }
      },
      { threshold: 0.15 }
    );
    playObserver.observe(sectionEl);

    return () => {
      loadObserver.disconnect();
      playObserver.disconnect();
    };
  }, [bannerVideo?.videoUrl]);

  // Hide gracefully if no active backend video exists
  if (!bannerVideo?.videoUrl) return null;

  const posterSrc = bannerVideo.posterUrl || DEFAULT_POSTER_SRC;
  const hasOverlayContent = Boolean(
    bannerVideo.subtitle ||
      bannerVideo.title ||
      (bannerVideo.ctaText && bannerVideo.ctaLink)
  );
  const isExternalCta = /^https?:\/\//i.test(bannerVideo.ctaLink);

  return (
    <section
      ref={sectionRef}
      aria-label={bannerVideo.title || "Wearaah Featured Campaign Video"}
      className="relative w-full my-8 sm:my-10 min-h-[420px] h-[58vh] sm:h-[68vh] lg:h-[78vh] max-h-[820px] overflow-hidden bg-[#14161A]"
    >
      {/* Poster Fallback */}
      <img
        src={posterSrc}
        alt={bannerVideo.title || "Wearaah Campaign"}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
      />

      {/* Ambient Looping Backend Campaign Video */}
      {shouldLoadVideo && !autoplayFailed && (
        <video
          ref={videoRef}
          src={bannerVideo.videoUrl}
          poster={posterSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
          onLoadedData={() => setIsVideoReady(true)}
          onCanPlay={() => setIsVideoReady(true)}
          onError={() => setAutoplayFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${
            isVideoReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Sophisticated Charcoal Cinematic Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/40" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/15 to-transparent" />

      {/* Dynamic API Overlay */}
      {hasOverlayContent && (
        <div className="relative z-10 h-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex items-end sm:items-center pb-12 sm:pb-0">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl text-white"
          >
            {bannerVideo.subtitle && (
              <span className="inline-block text-[11px] sm:text-xs font-medium uppercase tracking-[0.26em] text-white/80">
                {bannerVideo.subtitle}
              </span>
            )}

            {bannerVideo.title && (
              <h2 className="mt-3 font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight leading-[1.06] text-white drop-shadow-md">
                {bannerVideo.title}
              </h2>
            )}

            {bannerVideo.ctaText && bannerVideo.ctaLink && (
              <div className="mt-7">
                {isExternalCta ? (
                  <a
                    href={bannerVideo.ctaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-3 px-7 py-3.5 bg-white text-[#102A55] hover:bg-[#102A55] hover:text-white border border-white transition-all duration-300 text-xs font-semibold uppercase tracking-[0.18em] shadow-lg"
                  >
                    <span>{bannerVideo.ctaText}</span>
                    <FiArrowRight
                      size={15}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </a>
                ) : (
                  <Link
                    to={bannerVideo.ctaLink}
                    className="group inline-flex items-center gap-3 px-7 py-3.5 bg-white text-[#102A55] hover:bg-[#102A55] hover:text-white border border-white transition-all duration-300 text-xs font-semibold uppercase tracking-[0.18em] shadow-lg"
                  >
                    <span>{bannerVideo.ctaText}</span>
                    <FiArrowRight
                      size={15}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </Link>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </section>
  );
}
