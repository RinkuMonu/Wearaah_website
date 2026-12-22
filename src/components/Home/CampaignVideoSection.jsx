import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";

// Dedicated campaign video asset — swap this path if a custom widescreen campaign film is added
const CAMPAIGN_VIDEO_SRC = "/video/formal-video.mp4";
const CAMPAIGN_POSTER_SRC = "/images/15.jpg";

export default function CampaignVideoSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [autoplayFailed, setAutoplayFailed] = useState(false);

  // Lazy-load video near viewport & pause when scrolled out of view
  useEffect(() => {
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
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="The Wearaah Campaign"
      className="relative w-full min-h-[420px] h-[58vh] sm:h-[68vh] lg:h-[78vh] max-h-[820px] overflow-hidden bg-[#14161A]"
    >
      {/* Poster Fallback */}
      <img
        src={CAMPAIGN_POSTER_SRC}
        alt="The Wearaah Campaign"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
      />

      {/* Ambient Looping Campaign Video */}
      {shouldLoadVideo && !autoplayFailed && (
        <video
          ref={videoRef}
          src={CAMPAIGN_VIDEO_SRC}
          poster={CAMPAIGN_POSTER_SRC}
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

      {/* Minimal Editorial Overlay */}
      <div className="relative z-10 h-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex items-end sm:items-center pb-12 sm:pb-0">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl text-white"
        >
          <span className="inline-block text-[11px] sm:text-xs font-medium uppercase tracking-[0.26em] text-white/80">
            THE WEARAAH CAMPAIGN
          </span>

          <h2 className="mt-3 text-3xl sm:text-5xl lg:text-6xl font-semibold uppercase tracking-[0.06em] leading-[1.04] text-white drop-shadow-md">
            BEYOND THE ORDINARY.
          </h2>

          <p className="mt-3.5 text-sm sm:text-base font-light tracking-wide text-neutral-200 max-w-md">
            A new expression of modern men&apos;s style.
          </p>

          <div className="mt-7">
            <Link
              to="/mens"
              className="group inline-flex items-center gap-3 px-7 py-3.5 bg-white text-[#102A55] hover:bg-[#102A55] hover:text-white border border-white transition-all duration-300 text-xs font-semibold uppercase tracking-[0.18em] shadow-lg"
            >
              <span>DISCOVER THE COLLECTION</span>
              <FiArrowRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
