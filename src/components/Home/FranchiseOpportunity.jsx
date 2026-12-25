import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";

export default function FranchiseOpportunity() {
  const prefersReducedMotion = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const reveal = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section
      id="franchise-opportunity"
      className="bg-[#FFFFFF] border-t border-[#EAEAEA] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
        {/* Left: Large Editorial Menswear Lifestyle Video */}
        <motion.div {...reveal(0)} className="lg:col-span-6">
          <div className="aspect-[4/5] sm:aspect-[16/11] lg:aspect-[4/4.3] w-full overflow-hidden bg-neutral-200">
            <video
              src="/video/formal-video.mp4"
              poster="/assets/wearaah-boutique-partnership.jpg"
              autoPlay={!prefersReducedMotion}
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Partner with Wearaah — Contemporary Menswear Retail"
              className="w-full h-full object-cover object-center hover:scale-[1.02] transition-transform duration-700 ease-out"
            />
          </div>
        </motion.div>

        {/* Right: Minimal Editorial Partnership Copy */}
        <motion.div
          {...reveal(0.08)}
          className="lg:col-span-6 px-4 sm:px-8 lg:px-16 py-10 sm:py-16 lg:py-20 space-y-5 sm:space-y-6"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
            Retail Partnership
          </p>

          <div className="space-y-3">
            <h2 className="text-2xl sm:text-4xl lg:text-[44px] font-medium uppercase tracking-[0.08em] sm:tracking-[0.1em] text-[#1E1E1E] leading-[1.12]">
              PARTNER WITH WEARAAH
            </h2>
            <p className="font-serif text-lg sm:text-2xl font-normal text-[#102A55] tracking-tight">
              Build the Future of Menswear With Us.
            </p>
          </div>

          <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed max-w-xl font-light">
            Join Wearaah&apos;s growing journey and explore an opportunity to
            bring contemporary menswear and modern retail experiences to your
            market. Partner with us to build a brand experience focused on
            quality, style and ambition.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-6">
            <Link
              to="/franchise-opportunity"
              onClick={scrollToTop}
              className="group inline-flex items-center justify-center gap-2.5 sm:gap-3 w-full sm:w-auto px-5 sm:px-8 py-3.5 sm:py-4 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] transition-colors duration-300"
            >
              <span>EXPLORE FRANCHISE OPPORTUNITY</span>
              <FiArrowRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>

            <Link
              to="/franchise"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1E1E1E] hover:text-[#102A55] pb-0.5 border-b border-[#1E1E1E]/35 hover:border-[#102A55] transition-colors"
            >
              <span>Enquire Directly</span>
              <FiArrowRight size={13} />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
