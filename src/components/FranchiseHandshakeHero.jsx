import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiMapPin } from "react-icons/fi";
import { handleImageFallback } from "../utils/resolveImage";

const CYCLE_DURATION = 6.4;
// Keyframe timeline (0 -> 1):
// 0.00 - 0.10 : Both characters stand naturally with hands near trouser pockets
// 0.20 - 0.30 : Hands smoothly lift out of pockets and reach toward the centre
// 0.32        : Hands meet cleanly in a business handshake
// 0.38 - 0.66 : 3 gentle, synchronized up-and-down handshake motions
// 0.66 - 0.80 : Brief warm hold at the handshake
// 0.90 - 1.00 : Smoothly return near pockets for a seamless loop
const TIMES = [0, 0.1, 0.22, 0.32, 0.4, 0.48, 0.56, 0.64, 0.8, 0.92, 1];

export default function FranchiseHandshakeHero({
  badgeText = "Contemporary Men's Fashion Retail",
  rightTag = "",
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div className="relative rounded-2xl p-2 bg-white/10 border border-white/20 shadow-2xl">
        <div className="relative overflow-hidden rounded-xl aspect-[3/2] bg-white">
          <img
            src="/images/become.png"
            alt="Wearaah Business Partners Handshake"
            onError={(e) => handleImageFallback(e, "/images/centerbanner.webp")}
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B2868]/75 via-[#0B2868]/20 to-transparent" />
          <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0B2868]/90 border border-white/20 text-xs font-semibold uppercase tracking-wider text-white">
              <FiMapPin className="text-red-400 shrink-0" size={14} />
              <span>{badgeText}</span>
            </div>
            {rightTag && (
              <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-red-600 text-white text-[10px] font-bold uppercase tracking-widest shadow-md">
                {rightTag}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl p-2 bg-white/10 border border-white/20 shadow-2xl"
    >
      <div className="relative overflow-hidden rounded-xl aspect-[3/2] bg-white">
        {/* Subtle ambient background lighting */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.25, 0.55, 0.25], scale: [0.96, 1.04, 0.96] }}
          transition={{ duration: CYCLE_DURATION, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 49% 56%, rgba(11, 40, 104, 0.11) 0%, rgba(220, 38, 38, 0.05) 32%, transparent 65%)",
          }}
        />

        {/* 1. Left Character + Left Phone (stationary base) */}
        <motion.img
          src="/images/become.png"
          alt="Wearaah Business Partners Handshake"
          onError={(e) => handleImageFallback(e, "/images/centerbanner.webp")}
          initial={{ x: -10, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          style={{
            clipPath:
              "polygon(0% 0%, 46% 0%, 46% 52%, 37% 55%, 36% 68%, 45% 74%, 45% 100%, 0% 100%)",
          }}
        />

        {/* 2. Right Character + Right Phone (stationary base) */}
        <motion.img
          src="/images/become.png"
          alt=""
          aria-hidden="true"
          initial={{ x: 10, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          style={{
            clipPath:
              "polygon(53% 0%, 100% 0%, 100% 100%, 54% 100%, 54% 68%, 62% 52%, 58% 43%, 53% 47%)",
          }}
        />

        {/* 3. Left Partner Arm & Hand — starts near trouser pocket, lifts to center handshake */}
        <motion.img
          src="/images/become.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none will-change-transform"
          style={{
            clipPath: "polygon(35% 53%, 51.5% 57%, 51.5% 71%, 35% 68%)",
            transformOrigin: "37% 59%",
          }}
          animate={{
            x: [-10, -8, -4, 0, 0, 0, 0, 0, 0, -5, -10],
            y: [12, 10, 4, 0, -4, 3, -4, 2, 0, 6, 12],
            rotate: [34, 28, 13, 0, -2.2, 1.6, -2.2, 1.4, 0, 18, 34],
          }}
          transition={{
            duration: CYCLE_DURATION,
            times: TIMES,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* 4. Right Partner Arm & Hand — starts near trouser pocket, lifts to center handshake */}
        <motion.img
          src="/images/become.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none will-change-transform"
          style={{
            clipPath: "polygon(45% 43%, 62.5% 42%, 62.5% 57%, 51.5% 70%, 45% 69%)",
            transformOrigin: "59% 46%",
          }}
          animate={{
            x: [10, 8, 4, 0, 0, 0, 0, 0, 0, 5, 10],
            y: [12, 10, 4, 0, -4, 3, -4, 2, 0, 6, 12],
            rotate: [-34, -28, -13, 0, 2.2, -1.6, 2.2, -1.4, 0, -18, -34],
          }}
          transition={{
            duration: CYCLE_DURATION,
            times: TIMES,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* 5. Subtle Highlight Glow when Hands Connect */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute w-24 h-24 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: "48.5%",
            top: "63%",
            background:
              "radial-gradient(circle, rgba(255, 215, 130, 0.5) 0%, rgba(11, 40, 104, 0.2) 45%, transparent 72%)",
          }}
          animate={{
            opacity: [0, 0, 0.15, 0.9, 0.95, 0.85, 0.95, 0.85, 0.75, 0.2, 0],
            scale: [0.55, 0.65, 0.85, 1.05, 1.15, 1.05, 1.15, 1.05, 0.95, 0.7, 0.55],
          }}
          transition={{
            duration: CYCLE_DURATION,
            times: TIMES,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Bottom Caption Strip */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B2868]/75 via-[#0B2868]/15 to-transparent" />
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0B2868]/90 border border-white/20 text-xs font-semibold uppercase tracking-wider text-white">
            <FiMapPin className="text-red-400 shrink-0" size={14} />
            <span>{badgeText}</span>
          </div>
          {rightTag && (
            <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-red-600 text-white text-[10px] font-bold uppercase tracking-widest shadow-md">
              {rightTag}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
