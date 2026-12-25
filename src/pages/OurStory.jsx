import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import { handleImageFallback } from "../utils/resolveImage";

export default function OurStory() {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const reveal = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <div className="w-full bg-[#F7F6F2] text-[#242424] font-sans overflow-x-hidden">
      {/* ─── 1. EDITORIAL CAMPAIGN HERO ─── */}
      <section className="relative w-full min-h-[500px] sm:min-h-[600px] lg:min-h-[660px] max-h-[760px] flex items-end bg-[#14161A] overflow-hidden">
        <motion.img
          src="/assets/wearaah-three-models.png"
          alt="Wearaah contemporary menswear campaign"
          loading="eager"
          fetchPriority="high"
          onError={(e) => handleImageFallback(e, "/images/15.jpg")}
          initial={prefersReducedMotion ? false : { scale: 1.04, opacity: 0.9 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/20" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-16 pb-12 sm:pb-16 lg:pb-20 pt-24">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl text-white"
          >
            <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.26em] text-white/80 mb-3">
              About Wearaah
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight leading-[1.08] text-white">
              Elevated Essentials for the Modern Man.
            </h1>
            <p className="mt-5 text-sm sm:text-base lg:text-lg text-white/85 font-light leading-relaxed max-w-xl">
              Thoughtfully designed menswear that balances crisp tailoring,
              all-day comfort, and understated confidence.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── 2. BRAND INTRODUCTION ─── */}
      <section className="bg-[#FFFFFF] py-14 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-10">
        <motion.div
          {...reveal(0)}
          className="max-w-4xl mx-auto text-center space-y-6"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
            Who We Are
          </p>
          <h2 className="font-serif text-2xl sm:text-4xl lg:text-[42px] font-normal text-[#1E1E1E] leading-[1.22] tracking-tight">
            Wearaah was shaped around a straightforward idea: everyday men&apos;s
            clothing should look refined, feel effortless, and move naturally
            with every part of your day.
          </h2>
          <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed max-w-2xl mx-auto font-light">
            From structured shirts and tailored trousers to contemporary denim
            and versatile outerwear, every Wearaah piece is curated to bring
            clarity, comfort, and quiet confidence to your daily wardrobe.
          </p>
        </motion.div>
      </section>

      {/* ─── 3. OUR MISSION (Alternating Split: Image Left / Copy Right) ─── */}
      <section className="bg-[#F7F6F2] border-t border-[#EAEAEA]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
          <motion.div {...reveal(0)} className="lg:col-span-6">
            <div className="aspect-[4/5] w-full overflow-hidden bg-neutral-200">
              <img
                src="/assets/wearaah-denim-details.png"
                alt="Wearaah garment details and craftsmanship"
                decoding="async"
                onError={(e) => handleImageFallback(e, "/images/3.jpg")}
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            {...reveal(0.08)}
            className="lg:col-span-6 px-4 sm:px-6 lg:px-16 py-12 sm:py-20 space-y-5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
              Our Mission
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#1E1E1E] leading-[1.12] tracking-tight">
              To Deliver Effortless Style, Lasting Quality, and Everyday
              Confidence.
            </h2>
            <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed font-light">
              We focus on clean silhouettes, breathable fabrics, and dependable
              fits that remove the guesswork from getting dressed. Whether
              you&apos;re stepping into a meeting, travelling, or keeping things
              casual, Wearaah is built to help you feel composed without trying
              too hard.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── 4. OUR VISION (High-Contrast Dark Editorial Statement) ─── */}
      <section className="bg-[#14161A] text-white py-16 sm:py-32 px-4 sm:px-6 lg:px-10">
        <motion.div
          {...reveal(0)}
          className="max-w-4xl mx-auto text-center space-y-6"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-white/65">
            Our Vision
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-normal text-white leading-[1.1] tracking-tight">
            To Be the Everyday Wardrobe Modern Men Reach For First.
          </h2>
          <p className="text-sm sm:text-base text-white/70 font-light max-w-xl mx-auto leading-relaxed">
            A menswear destination defined by timeless restraint, versatile
            tailoring, and pieces that earn their place in your closet season
            after season.
          </p>
        </motion.div>
      </section>

      {/* ─── 5. OUR INSPIRATION (Alternating Split: Copy Left / Image Right) ─── */}
      <section className="bg-[#FFFFFF]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-center">
          <motion.div
            {...reveal(0)}
            className="lg:col-span-6 order-2 lg:order-1 px-4 sm:px-6 lg:px-16 py-12 sm:py-20 space-y-5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
              Our Inspiration
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#1E1E1E] leading-[1.12] tracking-tight">
              Shaped by Contemporary Dressing and Real Everyday Movement.
            </h2>
            <p className="text-sm sm:text-base text-[#5A5A5A] leading-relaxed font-light">
              Our designs draw from how men actually live and dress today—days
              that shift seamlessly between work, social plans, and quiet
              downtime. By pairing classic menswear proportions with modern
              comfort, we create shirts, denim, trousers, and layers that work
              together effortlessly.
            </p>
          </motion.div>

          <motion.div
            {...reveal(0.08)}
            className="lg:col-span-6 order-1 lg:order-2"
          >
            <div className="aspect-[4/5] w-full overflow-hidden bg-neutral-200">
              <img
                src="/assets/wearaah-denim-collage.png"
                alt="Wearaah contemporary menswear styling"
                decoding="async"
                onError={(e) => handleImageFallback(e, "/images/1.jpg")}
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── 6. VISUAL STORYTELLING (Clean Editorial Duo) ─── */}
      <section className="bg-[#F7F6F2] py-12 sm:py-24 px-4 sm:px-6 lg:px-16 border-t border-[#EAEAEA]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10">
          <motion.div {...reveal(0)} className="space-y-3">
            <div className="aspect-[4/5] w-full overflow-hidden bg-neutral-200">
              <img
                src="/images/3.jpg"
                alt="Wearaah tailored shirt silhouette"
                decoding="async"
                onError={(e) => handleImageFallback(e, "/images/15.jpg")}
                className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#5A5A5A] pt-1">
              <span>Tailored Silhouettes</span>
              <span className="text-[#102A55] font-medium">Everyday Fit</span>
            </div>
          </motion.div>

          <motion.div {...reveal(0.1)} className="space-y-3 md:mt-12">
            <div className="aspect-[4/5] w-full overflow-hidden bg-neutral-200">
              <img
                src="/images/15.jpg"
                alt="Wearaah contemporary casual layers"
                decoding="async"
                onError={(e) => handleImageFallback(e, "/images/2.jpg")}
                className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#5A5A5A] pt-1">
              <span>Considered Textures</span>
              <span className="text-[#102A55] font-medium">Modern Wardrobe</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── 7. CLOSING BRAND STATEMENT & CTA ─── */}
      <section className="bg-[#FFFFFF] py-14 sm:py-28 px-4 sm:px-6 lg:px-10 text-center border-t border-[#EAEAEA]">
        <motion.div {...reveal(0)} className="max-w-3xl mx-auto space-y-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#102A55]">
            Wearaah Menswear
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal text-[#1E1E1E] leading-[1.12] tracking-tight">
            Define Your Style. Own Every Room.
          </h2>
          <p className="text-sm sm:text-base text-[#5A5A5A] font-light max-w-lg mx-auto leading-relaxed">
            Explore our latest shirts, denim, trousers, and contemporary layers
            designed for modern menswear.
          </p>
          <div className="pt-3 flex justify-center">
            <Link
              to="/mens"
              className="group inline-flex items-center gap-3 px-9 py-4 bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-semibold uppercase tracking-[0.2em] transition-all duration-300"
            >
              <span>SHOP NOW</span>
              <FiArrowRight
                size={15}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
