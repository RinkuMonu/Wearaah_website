import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight, FiAward, FiCompass } from "react-icons/fi";
import FranchiseHandshakeHero from "../FranchiseHandshakeHero";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function FranchiseOpportunity() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <section
      id="franchise-opportunity"
      className="relative py-14 sm:py-20 bg-[#0B2868] border-t border-white/15 overflow-hidden"
    >
      {/* Subtle Decorative Background Accents */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-red-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-blue-400/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Store Visual */}
          <div className="lg:col-span-6">
            <FranchiseHandshakeHero
              badgeText="Retail Expansion Across India"
              rightTag="Official Partner"
            />
          </div>

          {/* Right Column: Promotional Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="lg:col-span-6 text-white space-y-5"
          >
            <motion.div variants={itemVariants} className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600 text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em]">
                <FiAward size={12} />
                <span>Wearaah Franchise Opportunity</span>
              </span>
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-2">
              <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-bold uppercase tracking-[0.05em] text-white leading-tight">
                OWN YOUR WEARAAH{" "}
                <span className="relative inline-block px-3 py-0.5 rounded-lg bg-[#E50914] text-white shadow-md shadow-red-950/30">
                  FRANCHISE
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="block h-[3px] w-full bg-white/90 rounded-full mt-0.5 origin-left"
                  />
                </span>
              </h2>
              <p className="text-base sm:text-xl font-medium text-blue-100 tracking-wide">
                Be Part of a Growing Men&apos;s Fashion Brand
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="w-16 h-1 bg-red-600 rounded-full"
            />

            <motion.p
              variants={itemVariants}
              className="text-sm sm:text-base text-blue-100/90 leading-relaxed max-w-xl"
            >
              Bring Wearaah&apos;s curated menswear experience to your city. Partner
              with our brand to launch an official retail destination featuring our
              signature shirts, denim, formal wear, and contemporary collections,
              backed by direct team guidance from enquiry to store launch.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={itemVariants}
              className="pt-2 flex flex-col sm:flex-row gap-3.5"
            >
              <Link
                to="/franchise-opportunity"
                onClick={scrollToTop}
                className="group relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold uppercase tracking-[0.12em] shadow-lg shadow-black/25 transition-all duration-300 hover:-translate-y-0.5"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
                <FiCompass size={16} />
                <span>EXPLORE FRANCHISE OPPORTUNITY</span>
                <FiArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/contact-us"
                onClick={scrollToTop}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-blue-50 text-[#0B2868] text-xs sm:text-sm font-bold uppercase tracking-[0.12em] shadow-md transition-all duration-300 hover:-translate-y-0.5"
              >
                <span>BECOME A FRANCHISE PARTNER</span>
                <FiArrowRight size={15} />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
