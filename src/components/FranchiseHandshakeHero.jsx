import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiMapPin } from "react-icons/fi";

const CYCLE_MS = 6200;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Articulated SVG handshake preserving the exact two-phone + two-partner
 * Wearaah illustration style, with continuous shoulder -> elbow -> wrist
 * kinematics so hands start near pockets, lift to meet in the centre,
 * perform 3 gentle coordinated shakes, hold briefly, and return smoothly.
 */
export default function FranchiseHandshakeHero({
  badgeText = "Contemporary Men's Fashion Retail",
  rightTag = "",
}) {
  const prefersReducedMotion = useReducedMotion();

  const leftBodyRef = useRef(null);
  const rightBodyRef = useRef(null);
  const leftSleeveRef = useRef(null);
  const rightSleeveRef = useRef(null);
  const leftOpenHandRef = useRef(null);
  const rightOpenHandRef = useRef(null);
  const claspRef = useRef(null);
  const glowRef = useRef(null);

  useEffect(() => {
    // Helper to apply a pose (progress 0 = hands near pockets, 1 = full handshake)
    const applyPose = (reach, shakeY, claspOpacity) => {
      const lean = reach * 9;

      if (leftBodyRef.current) {
        leftBodyRef.current.setAttribute("transform", `translate(${lean.toFixed(2)}, 0)`);
      }
      if (rightBodyRef.current) {
        rightBodyRef.current.setAttribute("transform", `translate(${(-lean).toFixed(2)}, 0)`);
      }

      // Left arm kinematics (Navy suit partner)
      const lsX = 286 + lean;
      const lsY = 250;
      const leX = lerp(256, 336, reach) + lean * 0.5;
      const leY = lerp(334, 344, reach) + shakeY * 0.35;
      const lwX = lerp(246, 424, reach);
      const lwY = lerp(418, 372, reach) + shakeY;

      if (leftSleeveRef.current) {
        leftSleeveRef.current.setAttribute(
          "d",
          `M ${lsX.toFixed(1)} ${lsY.toFixed(1)} Q ${leX.toFixed(1)} ${leY.toFixed(1)} ${lwX.toFixed(1)} ${lwY.toFixed(1)}`
        );
      }
      if (leftOpenHandRef.current) {
        const angle = (Math.atan2(lwY - leY, lwX - leX) * 180) / Math.PI;
        leftOpenHandRef.current.setAttribute(
          "transform",
          `translate(${lwX.toFixed(1)}, ${lwY.toFixed(1)}) rotate(${angle.toFixed(1)})`
        );
        leftOpenHandRef.current.style.opacity = String(1 - claspOpacity);
      }

      // Right arm kinematics (White shirt partner)
      const rsX = 610 - lean;
      const rsY = 236;
      const reX = lerp(638, 560, reach) - lean * 0.5;
      const reY = lerp(322, 332, reach) + shakeY * 0.35;
      const rwX = lerp(642, 476, reach);
      const rwY = lerp(406, 372, reach) + shakeY;

      if (rightSleeveRef.current) {
        rightSleeveRef.current.setAttribute(
          "d",
          `M ${rsX.toFixed(1)} ${rsY.toFixed(1)} Q ${reX.toFixed(1)} ${reY.toFixed(1)} ${rwX.toFixed(1)} ${rwY.toFixed(1)}`
        );
      }
      if (rightOpenHandRef.current) {
        const angle = (Math.atan2(rwY - reY, rwX - reX) * 180) / Math.PI;
        rightOpenHandRef.current.setAttribute(
          "transform",
          `translate(${rwX.toFixed(1)}, ${rwY.toFixed(1)}) rotate(${angle.toFixed(1)})`
        );
        rightOpenHandRef.current.style.opacity = String(1 - claspOpacity);
      }

      if (claspRef.current) {
        claspRef.current.setAttribute(
          "transform",
          `translate(450, ${(372 + shakeY).toFixed(2)})`
        );
        claspRef.current.style.opacity = String(claspOpacity);
      }

      if (glowRef.current) {
        glowRef.current.setAttribute(
          "transform",
          `translate(450, ${(372 + shakeY).toFixed(2)}) scale(${(0.8 + claspOpacity * 0.3).toFixed(2)})`
        );
        glowRef.current.style.opacity = String((claspOpacity * 0.85).toFixed(2));
      }
    };

    if (prefersReducedMotion) {
      applyPose(1, 0, 1);
      return undefined;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now) => {
      const t = ((now - start) % CYCLE_MS) / CYCLE_MS;

      let reach = 0;
      let shakeY = 0;
      let clasp = 0;

      if (t < 0.1) {
        // 0.00 - 0.10: Stand naturally with hands near pockets
        reach = 0;
        clasp = 0;
      } else if (t < 0.3) {
        // 0.10 - 0.30: Smoothly lift hands from pockets & meet in centre
        const p = (t - 0.1) / 0.2;
        reach = easeInOutCubic(p);
        clasp = p > 0.72 ? easeInOutCubic((p - 0.72) / 0.28) : 0;
      } else if (t < 0.66) {
        // 0.30 - 0.66: Connected handshake with 3 gentle coordinated shakes
        reach = 1;
        clasp = 1;
        const p = (t - 0.3) / 0.36;
        shakeY = -Math.sin(p * Math.PI * 6) * 8.5 * Math.sin(p * Math.PI);
      } else if (t < 0.78) {
        // 0.66 - 0.78: Brief warm hold
        reach = 1;
        clasp = 1;
        shakeY = 0;
      } else if (t < 0.94) {
        // 0.78 - 0.94: Release hands & return smoothly to pockets
        const p = (t - 0.78) / 0.16;
        reach = 1 - easeInOutCubic(p);
        clasp = p < 0.28 ? 1 - easeInOutCubic(p / 0.28) : 0;
      } else {
        // 0.94 - 1.00: Rest naturally before next cycle
        reach = 0;
        clasp = 0;
      }

      applyPose(reach, shakeY, clasp);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl p-2 bg-white/10 border border-white/20 shadow-2xl"
    >
      <div className="relative overflow-hidden rounded-xl aspect-[3/2] bg-white">
        <svg
          viewBox="0 0 900 600"
          className="w-full h-full block select-none"
          role="img"
          aria-label="Two Wearaah business partners shaking hands"
        >
          <defs>
            <radialGradient id="handshakeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#0B2868" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
            <clipPath id="leftPhoneClip">
              <rect x="82" y="72" width="246" height="432" rx="14" transform="rotate(-4 205 288)" />
            </clipPath>
            <clipPath id="rightPhoneClip">
              <rect x="572" y="74" width="246" height="432" rx="14" transform="rotate(4 695 290)" />
            </clipPath>
          </defs>

          {/* Clean white studio background */}
          <rect width="900" height="600" fill="#FFFFFF" />

          {/* ── LEFT SMARTPHONE (Blue Frame + Growth Chart) ── */}
          <g transform="rotate(-4 205 288)">
            <rect x="68" y="58" width="274" height="460" rx="22" fill="#2A57AD" />
            <rect x="82" y="74" width="246" height="428" rx="14" fill="#174596" />
            <rect x="165" y="64" width="80" height="6" rx="3" fill="#133A80" />
            {/* Bar chart + upward arrow */}
            <rect x="115" y="290" width="28" height="120" rx="4" fill="#2463C4" opacity="0.7" />
            <rect x="155" y="250" width="28" height="160" rx="4" fill="#2463C4" opacity="0.8" />
            <rect x="195" y="210" width="28" height="200" rx="4" fill="#2463C4" opacity="0.9" />
            <path d="M 248 410 L 248 165 L 230 185 L 260 128 L 290 185 L 272 165 L 272 410 Z" fill="#2A74D8" opacity="0.75" />
            <polyline
              points="115,245 162,195 205,175 245,130"
              fill="none"
              stroke="#60A5FA"
              strokeWidth="2.5"
              strokeDasharray="4 4"
            />
          </g>

          {/* ── RIGHT SMARTPHONE (Purple Frame + Teal Coin Screen) ── */}
          <g transform="rotate(4 695 290)">
            <rect x="558" y="60" width="274" height="460" rx="22" fill="#6D3BB8" />
            <rect x="572" y="76" width="246" height="428" rx="14" fill="#0B5357" />
            <rect x="655" y="66" width="80" height="6" rx="3" fill="#512A8F" />
            {/* Coin circles */}
            <circle cx="670" cy="175" r="32" fill="#177882" opacity="0.7" />
            <circle cx="670" cy="175" r="22" fill="#2196A3" opacity="0.5" />
            <text x="670" y="183" textAnchor="middle" fill="#0B5357" fontSize="24" fontWeight="bold">$</text>
            <circle cx="745" cy="275" r="46" fill="#177882" opacity="0.65" />
            <circle cx="745" cy="275" r="32" fill="#2196A3" opacity="0.45" />
            <text x="745" y="286" textAnchor="middle" fill="#0B5357" fontSize="34" fontWeight="bold">$</text>
          </g>

          {/* ── LEFT PARTNER (Navy Suit, Glasses, Lavender Tie) ── */}
          <g ref={leftBodyRef} clipPath="url(#leftPhoneClip)">
            {/* Trousers */}
            <path d="M 192 405 L 308 405 L 316 520 L 172 520 Z" fill="#8C6A3D" />
            {/* Suit Jacket */}
            <path d="M 225 232 C 250 220, 295 224, 308 248 L 315 412 L 195 412 L 210 265 Z" fill="#152647" />
            {/* White Shirt Collar & Lavender Tie */}
            <polygon points="256,228 290,228 282,295 262,295" fill="#EEF2F7" />
            <polygon points="270,242 280,242 285,310 274,322 266,310" fill="#9097D4" />
            {/* Neck & Head */}
            <rect x="256" y="196" width="24" height="36" rx="10" fill="#DF9674" />
            <ellipse cx="276" cy="166" rx="34" ry="42" fill="#E8A280" />
            {/* Hair */}
            <path d="M 240 155 C 238 115, 290 100, 326 112 C 330 128, 314 140, 294 140 L 258 142 L 254 166 L 242 166 Z" fill="#2F343D" />
            <path d="M 242 142 L 254 142 L 254 164 L 242 164 Z" fill="#6E7480" />
            {/* Glasses & Smile */}
            <circle cx="282" cy="164" r="10" fill="none" stroke="#1E293B" strokeWidth="2.2" />
            <circle cx="305" cy="164" r="10" fill="none" stroke="#1E293B" strokeWidth="2.2" />
            <line x1="292" y1="164" x2="295" y2="164" stroke="#1E293B" strokeWidth="2.2" />
            <circle cx="283" cy="164" r="2.2" fill="#1E293B" />
            <circle cx="304" cy="164" r="2.2" fill="#1E293B" />
            <path d="M 284 185 Q 293 192 300 185" fill="none" stroke="#B91C1C" strokeWidth="3" strokeLinecap="round" />
          </g>

          {/* ── RIGHT PARTNER (White Shirt, Navy Trousers, Hand in Left Pocket) ── */}
          <g ref={rightBodyRef} clipPath="url(#rightPhoneClip)">
            {/* Navy Trousers */}
            <path d="M 594 398 L 716 398 L 732 520 L 584 520 Z" fill="#1B2E4E" />
            {/* Belt */}
            <rect x="596" y="394" width="118" height="10" fill="#111C33" />
            <rect x="630" y="393" width="18" height="12" rx="2" fill="none" stroke="#CBD5E1" strokeWidth="2" />
            {/* Crisp Shirt */}
            <path d="M 605 228 C 630 218, 686 222, 712 246 L 722 396 L 596 396 L 596 265 Z" fill="#E6ECF5" />
            {/* Left Arm resting into trouser pocket */}
            <path
              d="M 702 252 Q 748 318 696 410"
              fill="none"
              stroke="#DCE4F0"
              strokeWidth="34"
              strokeLinecap="round"
            />
            <path d="M 684 405 L 704 405" stroke="#111C33" strokeWidth="3" strokeLinecap="round" />
            {/* Neck & Head */}
            <rect x="632" y="194" width="24" height="36" rx="10" fill="#DF9674" />
            <ellipse cx="638" cy="162" rx="34" ry="42" fill="#E8A280" />
            {/* Hair */}
            <path d="M 598 148 C 594 114, 634 106, 650 116 C 674 106, 694 134, 676 164 L 664 146 L 620 142 Z" fill="#3B1A1E" />
            {/* Eyes & Smile */}
            <circle cx="620" cy="160" r="3" fill="#1E293B" />
            <circle cx="642" cy="160" r="3" fill="#1E293B" />
            <path d="M 620 180 Q 631 189 644 179" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* ── ARTICULATED ARMS & HANDS (Outside phone clips so they meet cleanly in centre) ── */}
          {/* Subtle handshake connection glow */}
          <g ref={glowRef} transform="translate(450, 372)" style={{ opacity: 0 }}>
            <circle cx="0" cy="0" r="56" fill="url(#handshakeGlow)" />
          </g>

          {/* Left Partner Animated Arm */}
          <path
            ref={leftSleeveRef}
            d="M 286 250 Q 256 334 246 418"
            fill="none"
            stroke="#152647"
            strokeWidth="34"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Left Open Hand (visible while reaching/returning) */}
          <g ref={leftOpenHandRef} transform="translate(246, 418) rotate(98)">
            <ellipse cx="14" cy="0" rx="16" ry="11" fill="#E8A280" />
            <rect x="18" y="-8" width="14" height="5" rx="2.5" fill="#E8A280" />
            <rect x="20" y="-2" width="15" height="5" rx="2.5" fill="#DF9674" />
            <rect x="18" y="4" width="13" height="5" rx="2.5" fill="#E8A280" />
          </g>

          {/* Right Partner Animated Arm */}
          <path
            ref={rightSleeveRef}
            d="M 610 236 Q 638 322 642 406"
            fill="none"
            stroke="#E6ECF5"
            strokeWidth="34"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Right Open Hand (visible while reaching/returning) */}
          <g ref={rightOpenHandRef} transform="translate(642, 406) rotate(88)">
            <ellipse cx="14" cy="0" rx="16" ry="11" fill="#E8A280" />
            <rect x="18" y="-8" width="14" height="5" rx="2.5" fill="#E8A280" />
            <rect x="20" y="-2" width="15" height="5" rx="2.5" fill="#DF9674" />
            <rect x="18" y="4" width="13" height="5" rx="2.5" fill="#E8A280" />
          </g>

          {/* Interlocked Handshake Clasp (fades in smoothly when hands connect at centre) */}
          <g ref={claspRef} transform="translate(450, 372)" style={{ opacity: 0 }}>
            {/* Back palm */}
            <path d="M -28 -6 C -14 -18, 12 -16, 26 -4 L 22 14 C 6 22, -16 20, -28 8 Z" fill="#DF9674" />
            {/* Front clasping hand & thumb */}
            <path d="M -26 4 C -10 -12, 16 -10, 28 2 C 24 16, 8 22, -12 18 Z" fill="#E8A280" />
            <path d="M -10 -12 C 2 -18, 14 -12, 12 -4 C 4 -2, -4 -4, -10 -12 Z" fill="#DF9674" />
            {/* Interlocked fingers */}
            <rect x="-8" y="6" width="18" height="5.5" rx="2.7" fill="#DF9674" />
            <rect x="-10" y="12" width="17" height="5.5" rx="2.7" fill="#D48866" />
            <rect x="-7" y="18" width="14" height="5" rx="2.5" fill="#DF9674" />
          </g>

          {/* Decorative Bottom Leaves (matching original illustration) */}
          <g fill="#3898EC" opacity="0.9">
            <ellipse cx="226" cy="492" rx="6" ry="13" transform="rotate(-30 226 492)" />
            <ellipse cx="242" cy="488" rx="6" ry="13" transform="rotate(28 242 488)" />
            <ellipse cx="234" cy="474" rx="5" ry="12" />
            <ellipse cx="688" cy="494" rx="6" ry="13" transform="rotate(-28 688 494)" />
            <ellipse cx="704" cy="490" rx="6" ry="13" transform="rotate(30 704 490)" />
            <ellipse cx="696" cy="476" rx="5" ry="12" />
          </g>
        </svg>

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
