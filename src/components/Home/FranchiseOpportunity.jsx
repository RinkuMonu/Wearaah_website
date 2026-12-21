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
      className="relative py-14 sm:py-20 bg-white border-t border-[#EAEAEA] overflow-hidden"
    >
      {/* Subtle Decorative Background Accents */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#102A55]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#D62828]/5 blur-3xl" />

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
            className="lg:col-span-6 text-[#102A55] space-y-5"
          >
            <motion.div variants={itemVariants} className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#102A55] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em]">
                <FiAward size={12} />
                <span>Wearaah Franchise Opportunity</span>
              </span>
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-2">
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold uppercase tracking-[0.05em] text-[#102A55] leading-[1.15]">
                OWN YOUR WEARAAH{" "}
                <span className="block text-[#D62828]">FRANCHISE</span>
              </h2>
              <p className="text-base sm:text-xl font-medium text-[#102A55] tracking-wide">
                Be Part of a Growing Men&apos;s Fashion Brand
              </p>
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="w-16 h-1 bg-[#D62828] rounded-full"
            />

            <motion.p
              variants={itemVariants}
              className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl"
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
                className="group relative overflow-hidden inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#102A55] hover:bg-[#0A1D3D] text-white text-xs sm:text-sm font-bold uppercase tracking-[0.12em] shadow-sm transition-all duration-300 hover:-translate-y-0.5"
              >
                <span className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <FiCompass size={16} />
                <span>EXPLORE FRANCHISE OPPORTUNITY</span>
                <FiArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/franchise"
                onClick={scrollToTop}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#F7F6F2] hover:bg-[#EAEAEA] text-[#102A55] border border-[#EAEAEA] text-xs sm:text-sm font-bold uppercase tracking-[0.12em] transition-all duration-300 hover:-translate-y-0.5"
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
