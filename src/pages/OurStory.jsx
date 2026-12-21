import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import { handleImageFallback } from "../utils/resolveImage";

const PHILOSOPHY_PILLARS = [
  {
    number: "01",
    title: "Style with Purpose.",
    description:
      "True style does not need to be loud or complicated. We focus on clean silhouettes, balanced proportions, and versatile tones designed to move effortlessly from morning meetings to evening plans.",
    tag: "Intentional Design",
  },
  {
    number: "02",
    title: "Quality in Every Detail.",
    description:
      "Every garment is chosen for its hand-feel, drape, and lasting structure. From breathable weaves to crisp seams and refined finishes, we care about the details you notice every time you put it on.",
    tag: "Refined Craft",
  },
  {
    number: "03",
    title: "Confidence Without Compromise.",
    description:
      "Great menswear should never ask you to choose between looking sharp and feeling at ease. Our pieces are tailored to deliver everyday comfort alongside a composed, modern presence.",
    tag: "Everyday Ease",
  },
];

const EXPERIENCE_POINTS = [
  {
    label: "Contemporary Men's Fashion",
    detail:
      "Modern cuts and curated essentials shaped around how men actually dress today.",
  },
  {
    label: "Versatile Everyday Styling",
    detail:
      "Shirts, denim, trousers, and outerwear designed to pair seamlessly across your wardrobe.",
  },
  {
    label: "Premium-Looking Designs",
    detail:
      "Clean tailoring, restrained accents, and elevated textures that stand out quietly.",
  },
  {
    label: "Confidence and Individuality",
    detail:
      "Clothing built to complement your own personal rhythm—never overpowering it.",
  },
];

export default function OurStory() {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const fadeUp = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <div className="w-full bg-[#F7F6F2] text-[#242424] font-sans overflow-x-hidden">
      {/* ─── 1. PREMIUM HERO SECTION ─── */}
      <section className="relative w-full min-h-[66vh] sm:min-h-[76vh] flex items-end overflow-hidden bg-[#102A55]">
        <motion.img
          src="/assets/wearaah-three-models.png"
          alt="Wearaah contemporary menswear editorial"
          loading="eager"
          fetchPriority="high"
          onError={(e) => handleImageFallback(e, "/images/15.jpg")}
          initial={prefersReducedMotion ? false : { scale: 1.06, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full object-cover object-top"
        />

        {/* Editorial Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 py-14 sm:py-20">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl text-white"
          >
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.26em] text-blue-200 mb-4">
              Our Story • Wearaah
            </span>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.08] text-white">
              More Than Just What You Wear.
            </h1>
            <p className="mt-5 text-sm sm:text-base lg:text-lg text-white/85 font-light leading-relaxed max-w-xl">
              Wearaah is a contemporary men&apos;s fashion brand built around
              modern style, effortless comfort, and quiet confidence for every
              day.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── 2. OUR STORY (Editorial Image + Narrative) ─── */}
      <section className="bg-[#F7F6F2] py-16 sm:py-24 border-b border-[#EAEAEA]">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* Editorial Visual */}
            <motion.div {...fadeUp(0)} className="lg:col-span-6">
              <div className="group relative overflow-hidden rounded-2xl bg-white border border-[#EAEAEA] p-2.5 sm:p-3 shadow-xs">
                <div className="overflow-hidden rounded-xl aspect-[4/5] bg-neutral-100">
                  <img
                    src="/assets/wearaah-denim-details.png"
                    alt="Wearaah menswear fabric and tailoring detail"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => handleImageFallback(e, "/images/3.jpg")}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="pt-3 px-1 flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#475569]">
                  <span>Contemporary Essentials</span>
                  <span className="text-[#102A55] font-semibold">Wearaah Edit</span>
                </div>
              </div>
            </motion.div>

            {/* Brand Narrative */}
            <motion.div {...fadeUp(0.1)} className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                  01 — Our Story
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-[#102A55] leading-snug">
                  Modern Style Meets Daily Comfort.
                </h2>
              </div>

              <div className="w-12 h-[2px] bg-[#102A55]" />

              <div className="space-y-4 text-sm sm:text-base text-[#475569] leading-relaxed">
                <p>
                  <strong className="font-semibold text-[#242424]">Wearaah</strong>{" "}
                  was created with a clear belief: everyday menswear should feel
                  as good as it looks—simple, considered, and dependable.
                </p>
                <p>
                  We design and curate wardrobe staples for men who value clean
                  aesthetics, timeless silhouettes, and garments that transition
                  naturally through work, travel, and off-duty moments.
                </p>
                <p>
                  From crisp shirts and tailored trousers to structured denim
                  and layered outerwear, our focus remains on accessible luxury,
                  lasting comfort, and a refined shopping experience.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── 3. OUR PHILOSOPHY ─── */}
      <section className="bg-white py-16 sm:py-24 border-b border-[#EAEAEA]">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
          <motion.div
            {...fadeUp(0)}
            className="max-w-2xl mb-12 sm:mb-14"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
              02 — Our Philosophy
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-[#102A55]">
              Three Principles Behind Every Piece.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {PHILOSOPHY_PILLARS.map((pillar, idx) => (
              <motion.article
                key={pillar.number}
                {...fadeUp(idx * 0.08)}
                className="group bg-[#F7F6F2] border border-[#EAEAEA] hover:border-[#102A55]/35 rounded-2xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-xs font-bold tracking-[0.2em] text-[#102A55]">
                      {pillar.number}
                    </span>
                    <span className="w-8 h-[1px] bg-[#102A55]/30 group-hover:w-12 group-hover:bg-[#102A55] transition-all duration-300" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-[#102A55] tracking-tight mb-3">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div className="pt-6 mt-7 border-t border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#102A55]/80">
                  {pillar.tag}
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 4. THE WEARAAH EXPERIENCE ─── */}
      <section className="bg-[#F7F6F2] py-16 sm:py-24 border-b border-[#EAEAEA]">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Experience Highlights */}
            <motion.div {...fadeUp(0)} className="lg:col-span-6 space-y-8">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                  03 — The Wearaah Experience
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-[#102A55] leading-snug">
                  Designed for How You Live &amp; Dress Today.
                </h2>
              </div>

              <div className="divide-y divide-[#EAEAEA] border-y border-[#EAEAEA]">
                {EXPERIENCE_POINTS.map((item) => (
                  <div
                    key={item.label}
                    className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-6"
                  >
                    <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#102A55] sm:w-56 shrink-0">
                      {item.label}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right: Dual Editorial Photography */}
            <motion.div
              {...fadeUp(0.1)}
              className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-5"
            >
              <div className="group overflow-hidden rounded-2xl bg-white border border-[#EAEAEA] p-2 shadow-xs">
                <div className="overflow-hidden rounded-xl aspect-[3/4] bg-neutral-100">
                  <img
                    src="/assets/wearaah-denim-collage.png"
                    alt="Wearaah versatile menswear styling"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => handleImageFallback(e, "/images/1.jpg")}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </div>

              <div className="group overflow-hidden rounded-2xl bg-white border border-[#EAEAEA] p-2 shadow-xs mt-6 sm:mt-10">
                <div className="overflow-hidden rounded-xl aspect-[3/4] bg-neutral-100">
                  <img
                    src="/images/3.jpg"
                    alt="Wearaah tailored shirt craftsmanship"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => handleImageFallback(e, "/images/15.jpg")}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── 5. BRAND STATEMENT CLOSING CTA ─── */}
      <section className="bg-white py-20 sm:py-28 px-6 sm:px-10 text-center">
        <motion.div {...fadeUp(0)} className="max-w-3xl mx-auto">
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
            Wearaah Menswear
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#102A55] leading-[1.15]">
            Define Your Style. Own Your Identity.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#475569] max-w-xl mx-auto leading-relaxed">
            Explore shirts, denim, tailored trousers, and seasonal layers crafted
            for modern confidence.
          </p>

          <div className="mt-9 flex justify-center">
            <Link
              to="/mens"
              className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-bold uppercase tracking-[0.18em] shadow-sm transition-all duration-300 hover:-translate-y-0.5"
            >
              <span>EXPLORE THE COLLECTION</span>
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
