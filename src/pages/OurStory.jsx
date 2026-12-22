import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowDown, FiArrowRight } from "react-icons/fi";
import { handleImageFallback } from "../utils/resolveImage";

const PHILOSOPHY_PILLARS = [
  {
    number: "01",
    title: "Style with Purpose.",
    description:
      "True style does not need to be loud or complicated. We focus on clean silhouettes, balanced proportions, and versatile tones designed to move effortlessly from morning meetings to evening plans.",
    tag: "Intentional Design",
    image: "/assets/wearaah-denim-details.png",
    fallback: "/images/3.jpg",
  },
  {
    number: "02",
    title: "Quality in Every Detail.",
    description:
      "Every garment is chosen for its hand-feel, drape, and lasting structure. From breathable weaves to crisp seams and refined finishes, we care about the details you notice every time you put it on.",
    tag: "Refined Craft",
    image: "/assets/wearaah-denim-collage.png",
    fallback: "/images/1.jpg",
  },
  {
    number: "03",
    title: "Confidence Without Compromise.",
    description:
      "Great menswear should never ask you to choose between looking sharp and feeling at ease. Our pieces are tailored to deliver everyday comfort alongside a composed, modern presence.",
    tag: "Everyday Ease",
    image: "/images/3.jpg",
    fallback: "/images/15.jpg",
  },
];

const EXPERIENCE_POINTS = [
  {
    code: "01",
    label: "Contemporary Men's Fashion",
    detail:
      "Modern cuts and curated essentials shaped around how men actually dress today.",
  },
  {
    code: "02",
    label: "Versatile Everyday Styling",
    detail:
      "Shirts, denim, trousers, and outerwear designed to pair seamlessly across your wardrobe.",
  },
  {
    code: "03",
    label: "Premium-Looking Designs",
    detail:
      "Clean tailoring, restrained accents, and elevated textures that stand out quietly.",
  },
  {
    code: "04",
    label: "Confidence and Individuality",
    detail:
      "Clothing built to complement your own personal rhythm—never overpowering it.",
  },
];

const STORY_CHAPTERS = [
  "Wearaah was created with a clear belief: everyday menswear should feel as good as it looks—simple, considered, and dependable.",
  "We design and curate wardrobe staples for men who value clean aesthetics, timeless silhouettes, and garments that transition naturally through work, travel, and off-duty moments.",
  "From crisp shirts and tailored trousers to structured denim and layered outerwear, our focus remains on accessible luxury, lasting comfort, and a refined shopping experience.",
];

export default function OurStory() {
  const prefersReducedMotion = useReducedMotion();
  const [activePillar, setActivePillar] = useState(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const fadeUp = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
        };

  const currentPillar = PHILOSOPHY_PILLARS[activePillar] || PHILOSOPHY_PILLARS[0];

  return (
    <div className="w-full bg-[#F7F6F2] text-[#242424] font-sans overflow-x-hidden">
      {/* ─── 1. MAGAZINE SPLIT HERO ─── */}
      <section className="relative w-full bg-[#F7F6F2] border-b border-[#EAEAEA]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Typography */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
                <span className="w-8 h-[1px] bg-[#102A55]" />
                <span>Our Story • Wearaah</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-[1.05] text-[#102A55]">
                More Than Just What You Wear.
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-[#475569] font-light leading-relaxed max-w-xl">
                Wearaah is a contemporary men&apos;s fashion brand built around
                modern style, effortless comfort, and quiet confidence for every
                day.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="#story-journal"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-300 hover:-translate-y-0.5"
                >
                  <span>Read Our Story</span>
                  <FiArrowDown size={14} />
                </a>
                <Link
                  to="/mens"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#102A55] text-[#102A55] hover:text-white border border-[#102A55]/25 text-xs font-semibold uppercase tracking-[0.16em] transition-all duration-300"
                >
                  <span>Explore Collection</span>
                  <FiArrowRight size={14} />
                </Link>
              </div>
            </motion.div>

            {/* Right Framed Editorial Portrait */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 relative"
            >
              <div className="relative overflow-hidden rounded-3xl bg-white border border-[#EAEAEA] p-2.5 sm:p-3 shadow-sm">
                <div className="overflow-hidden rounded-2xl aspect-[4/4.4] bg-neutral-200">
                  <img
                    src="/assets/wearaah-three-models.png"
                    alt="Wearaah contemporary menswear editorial"
                    loading="eager"
                    fetchPriority="high"
                    onError={(e) => handleImageFallback(e, "/images/15.jpg")}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="mt-3 px-2 pb-1 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#475569]">
                  <span>Contemporary Menswear</span>
                  <span className="font-semibold text-[#102A55]">
                    Designed For Every Day
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── 2. EDITORIAL MANIFESTO STRIP ─── */}
      <section className="bg-white border-b border-[#EAEAEA] py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <motion.blockquote
            {...fadeUp(0)}
            className="text-xl sm:text-2xl lg:text-3xl font-light text-[#102A55] leading-snug tracking-tight"
          >
            &ldquo;Everyday menswear should feel as good as it looks — simple,
            considered, and dependable.&rdquo;
          </motion.blockquote>
          <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#475569]">
            <span>Clean Silhouettes</span>
            <span className="hidden sm:inline text-[#CBD5E1]">•</span>
            <span>Refined Fabrics</span>
            <span className="hidden sm:inline text-[#CBD5E1]">•</span>
            <span>All-Day Comfort</span>
          </div>
        </div>
      </section>

      {/* ─── 3. STICKY LOOKBOOK + INTERACTIVE PHILOSOPHY ─── */}
      <section
        id="story-journal"
        className="bg-[#F7F6F2] py-16 sm:py-24 border-b border-[#EAEAEA]"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Sticky Visual Frame */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="rounded-3xl bg-white border border-[#EAEAEA] p-3 shadow-xs">
                <div className="relative overflow-hidden rounded-2xl aspect-[4/5] bg-neutral-100">
                  <img
                    src={currentPillar.image}
                    alt={currentPillar.title}
                    loading="lazy"
                    decoding="async"
                    onError={(e) =>
                      handleImageFallback(e, currentPillar.fallback)
                    }
                    className="w-full h-full object-cover transition-all duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 text-white">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/80">
                      Pillar {currentPillar.number} • {currentPillar.tag}
                    </span>
                    <p className="mt-1 text-base font-medium text-white">
                      {currentPillar.title}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Story Narrative + Interactive Philosophy Selector */}
            <div className="lg:col-span-7 space-y-12">
              <motion.div {...fadeUp(0)} className="space-y-5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                  01 — The Wearaah Story
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-[#102A55] leading-snug">
                  Modern Style Meets Daily Comfort.
                </h2>
                <div className="space-y-4 text-sm sm:text-base text-[#475569] leading-relaxed">
                  {STORY_CHAPTERS.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              </motion.div>

              <motion.div {...fadeUp(0.08)} className="space-y-4">
                <div className="pb-2 border-b border-[#E2DFD7]">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#102A55]">
                    02 — Our Philosophy
                  </span>
                  <h3 className="mt-1.5 text-xl sm:text-2xl font-medium text-[#102A55]">
                    Three Principles Behind Every Piece.
                  </h3>
                </div>

                <div className="space-y-3">
                  {PHILOSOPHY_PILLARS.map((pillar, idx) => {
                    const isSelected = activePillar === idx;
                    return (
                      <button
                        key={pillar.number}
                        type="button"
                        onClick={() => setActivePillar(idx)}
                        onMouseEnter={() => setActivePillar(idx)}
                        className={`w-full text-left rounded-2xl p-5 sm:p-6 border transition-all duration-250 cursor-pointer ${
                          isSelected
                            ? "bg-white border-[#102A55]/35 shadow-sm"
                            : "bg-white/60 border-[#EAEAEA] hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <span
                              className={`text-xs font-bold tracking-[0.18em] px-2.5 py-1 rounded-full ${
                                isSelected
                                  ? "bg-[#102A55] text-white"
                                  : "bg-[#F0F4FA] text-[#102A55]"
                              }`}
                            >
                              {pillar.number}
                            </span>
                            <h4 className="text-base sm:text-lg font-semibold text-[#102A55]">
                              {pillar.title}
                            </h4>
                          </div>
                          <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                            {pillar.tag}
                          </span>
                        </div>
                        <p className="mt-3 text-xs sm:text-sm text-[#475569] leading-relaxed">
                          {pillar.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. DARK EDITORIAL LOOKBOOK: THE WEARAAH EXPERIENCE ─── */}
      <section className="bg-[#16181D] text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Dual Staggered Lookbook Photos */}
            <motion.div
              {...fadeUp(0)}
              className="lg:col-span-5 grid grid-cols-2 gap-4"
            >
              <div className="overflow-hidden rounded-2xl aspect-[3/4] bg-white/5 border border-white/10">
                <img
                  src="/assets/wearaah-denim-collage.png"
                  alt="Wearaah versatile menswear styling"
                  decoding="async"
                  onError={(e) => handleImageFallback(e, "/images/1.jpg")}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="overflow-hidden rounded-2xl aspect-[3/4] bg-white/5 border border-white/10 mt-8">
                <img
                  src="/images/3.jpg"
                  alt="Wearaah tailored shirt craftsmanship"
                  decoding="async"
                  onError={(e) => handleImageFallback(e, "/images/15.jpg")}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </motion.div>

            {/* Right: 2x2 Experience Grid */}
            <motion.div {...fadeUp(0.1)} className="lg:col-span-7 space-y-8">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/65">
                  03 — The Wearaah Experience
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-white leading-snug">
                  Designed for How You Live &amp; Dress Today.
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {EXPERIENCE_POINTS.map((item) => (
                  <div
                    key={item.code}
                    className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 hover:border-white/25 transition-colors"
                  >
                    <span className="text-[11px] font-semibold tracking-[0.2em] text-white/50">
                      {item.code}
                    </span>
                    <h3 className="mt-2 text-sm font-semibold uppercase tracking-wider text-white">
                      {item.label}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-white/70 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── 5. BRAND STATEMENT CLOSING CTA ─── */}
      <section className="bg-[#F7F6F2] py-16 sm:py-24 px-5 sm:px-8 text-center">
        <motion.div {...fadeUp(0)} className="max-w-3xl mx-auto">
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#102A55]">
            Wearaah Menswear
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#102A55] leading-[1.12]">
            Define Your Style. Own Your Identity.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#475569] max-w-xl mx-auto leading-relaxed">
            Explore shirts, denim, tailored trousers, and seasonal layers crafted
            for modern confidence.
          </p>

          <div className="mt-8 flex justify-center">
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
