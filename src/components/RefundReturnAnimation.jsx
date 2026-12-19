import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function RefundReturnAnimation() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="w-full overflow-hidden rounded-xl bg-[#F8FAFC] border border-neutral-200/80">
      <svg
        viewBox="0 0 460 320"
        role="img"
        aria-label="Animated Wearaah doorstep return pickup illustration showing a customer handing a return parcel to a delivery partner next to a mobile return screen"
        className="w-full h-auto block select-none"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
      >
        <defs>
          <linearGradient id="returnSceneBg" x1="0" y1="0" x2="460" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F5F8FE" />
          </linearGradient>

          <linearGradient id="groundOvalGrad" x1="35" y1="265" x2="425" y2="295" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B2868" />
            <stop offset="100%" stopColor="#123A8C" />
          </linearGradient>

          <linearGradient id="phoneCardGrad" x1="230" y1="24" x2="368" y2="270" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#EEF3FB" />
          </linearGradient>

          <linearGradient id="returnPillGrad" x1="98" y1="54" x2="210" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B2868" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          <linearGradient id="parcelFrontGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCE9FA" />
            <stop offset="100%" stopColor="#BFD5F4" />
          </linearGradient>

          <linearGradient id="parcelSideGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B4CCF0" />
            <stop offset="100%" stopColor="#94B6E8" />
          </linearGradient>
        </defs>

        {/* Clean White / Subtle Light-Blue Background */}
        <rect x="0" y="0" width="460" height="320" fill="url(#returnSceneBg)" />

        {/* Deep Navy Ground Platform Oval (matching reference composition) */}
        <ellipse cx="228" cy="272" rx="194" ry="27" fill="url(#groundOvalGrad)" />

        {/* ─── RIGHT: MOBILE RETURN APP UI MOCKUP ─── */}
        <g transform="translate(226, 22)">
          {/* Subtle Card Shadow */}
          <rect x="4" y="4" width="142" height="248" rx="14" fill="#0B2868" opacity="0.06" />
          {/* Phone / App Screen */}
          <rect
            x="0"
            y="0"
            width="142"
            height="248"
            rx="14"
            fill="url(#phoneCardGrad)"
            stroke="#DCE6F5"
            strokeWidth="1.2"
          />

          {/* Top Bar Icons (Home + Hamburger) */}
          <path
            d="M 14 20 L 20 15 L 26 20 V 26 H 22 V 22 H 18 V 26 H 14 Z"
            stroke="#94A3B8"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <line x1="120" y1="16" x2="130" y2="16" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="120" y1="20" x2="130" y2="20" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="120" y1="24" x2="130" y2="24" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" />

          {/* Search Bar */}
          <rect x="14" y="38" width="114" height="16" rx="8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
          <circle cx="118" cy="46" r="3" stroke="#94A3B8" strokeWidth="1.2" />
          <line x1="120.5" y1="48.5" x2="123" y2="51" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />

          {/* Product Thumbnail + Skeleton Details */}
          <rect x="14" y="68" width="32" height="32" rx="4" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
          <rect x="21" y="75" width="18" height="18" rx="2" fill="#DBEAFE" />
          <rect x="54" y="71" width="66" height="4" rx="2" fill="#CBD5E1" />
          <rect x="54" y="80" width="52" height="3.5" rx="1.75" fill="#E2E8F0" />
          <rect x="54" y="88" width="60" height="3.5" rx="1.75" fill="#E2E8F0" />
          <rect x="54" y="96" width="36" height="3.5" rx="1.75" fill="#E2E8F0" />

          {/* Interactive "RETURN" CTA Button inside App */}
          <motion.g
            style={{ transformOrigin: "71px 128px" }}
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    scale: [1, 1.04, 1],
                  }
            }
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <rect x="19" y="116" width="104" height="24" rx="12" fill="#0B2868" />
            <text
              x="71"
              y="131.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="800"
              letterSpacing="1"
              fontFamily="sans-serif"
            >
              RETURN
            </text>
          </motion.g>
        </g>

        {/* ─── STACKED PARCEL BOXES IN FRONT OF APP CARD ─── */}
        <g>
          {/* Back Top Box */}
          <rect x="276" y="172" width="84" height="44" rx="2" fill="#E2EEFC" stroke="#B6CEF0" strokeWidth="1.1" />
          <rect x="311" y="172" width="14" height="18" fill="#0B2868" opacity="0.85" />
          <rect x="282" y="204" width="22" height="7" rx="1" fill="#FFFFFF" opacity="0.85" />

          {/* Front Left Tall Box */}
          <rect x="248" y="196" width="66" height="76" rx="2" fill="url(#parcelFrontGrad)" stroke="#9ABCEB" strokeWidth="1.2" />
          <rect x="275" y="196" width="12" height="30" fill="#0B2868" />
          <rect x="254" y="256" width="24" height="9" rx="1.5" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="0.8" />
          <line x1="258" y1="260.5" x2="274" y2="260.5" stroke="#0B2868" strokeWidth="1.4" strokeLinecap="round" />

          {/* Front Middle Wide Box */}
          <rect x="304" y="216" width="108" height="56" rx="2" fill="#D5E5FA" stroke="#9ABCEB" strokeWidth="1.2" />
          <rect x="304" y="216" width="14" height="56" fill="#C0D7F6" />
          <rect x="322" y="256" width="26" height="9" rx="1.5" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="0.8" />
          <circle cx="327" cy="260.5" r="2" fill="#E50914" />
          <line x1="332" y1="260.5" x2="344" y2="260.5" stroke="#0B2868" strokeWidth="1.4" strokeLinecap="round" />

          {/* Front Small Box (bottom right) */}
          <rect x="366" y="228" width="48" height="44" rx="2" fill="url(#parcelSideGrad)" stroke="#89B0E6" strokeWidth="1.2" />
          <rect x="385" y="228" width="10" height="18" fill="#0B2868" opacity="0.9" />
          <rect x="372" y="258" width="20" height="8" rx="1" fill="#FFFFFF" opacity="0.9" />
        </g>

        {/* ─── FLOATING "RETURN" NOTIFICATION BADGE (TOP-LEFT/CENTER) ─── */}
        <g transform="translate(96, 54)">
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Soft Drop Shadow */}
            <rect x="2" y="4" width="118" height="36" rx="10" fill="#0B2868" opacity="0.16" />
            {/* Pill Body */}
            <rect x="0" y="0" width="118" height="36" rx="10" fill="url(#returnPillGrad)" />
            {/* Avatar Circle */}
            <circle cx="20" cy="18" r="11" fill="#FFFFFF" />
            <circle cx="20" cy="15.5" r="4" fill="#0B2868" />
            <path d="M 13.5 24.5 C 14.5 20.5 25.5 20.5 26.5 24.5" fill="#3B82F6" />

            {/* "RETURN" Text + Red Status Dot */}
            <text
              x="38"
              y="15"
              fill="#FFFFFF"
              fontSize="9"
              fontWeight="800"
              letterSpacing="0.8"
              fontFamily="sans-serif"
            >
              RETURN
            </text>
            <motion.circle
              cx="88"
              cy="11.5"
              r="2.8"
              fill="#E50914"
              style={{ transformOrigin: "88px 11.5px" }}
              animate={prefersReducedMotion ? undefined : { scale: [1, 1.35, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            />
            <rect x="38" y="20" width="62" height="2.6" rx="1.3" fill="#93C5FD" />
            <rect x="38" y="25.5" width="46" height="2.6" rx="1.3" fill="#DBEAFE" opacity="0.8" />
          </motion.g>
        </g>

        {/* ─── LEFT: DELIVERY PICKUP PARTNER (BLUE CAP + BLUE JACKET) ─── */}
        <g transform="translate(48, 108)">
          {/* Back Leg */}
          <path d="M 28 96 L 34 148 L 26 150 L 18 100 Z" fill="#1E293B" />
          {/* Front Leg */}
          <path d="M 16 96 L 20 154 L 11 154 L 6 100 Z" fill="#0F172A" />
          {/* Shoes */}
          <ellipse cx="17" cy="156" rx="8" ry="3.5" fill="#0B2868" />
          <ellipse cx="32" cy="151" rx="8" ry="3.5" fill="#1E3A8A" />

          {/* Torso / Delivery Jacket */}
          <path
            d="M 8 44 C 8 36 16 32 24 34 L 34 40 L 34 98 L 6 98 Z"
            fill="#2563EB"
          />
          {/* Jacket Collar / Pocket Accent */}
          <path d="M 22 34 L 30 46 L 22 46 Z" fill="#1D4ED8" />

          {/* Head & Cap */}
          <circle cx="24" cy="21" r="10.5" fill="#FDBA9A" />
          {/* Hair / Ear */}
          <path d="M 14 19 C 13 12 22 9 29 12" fill="#0F172A" />
          {/* Delivery Cap */}
          <path d="M 12 16 C 12 8 28 6 33 14 L 41 16 L 12 16 Z" fill="#0B2868" />
          <rect x="13" y="14" width="21" height="2.5" rx="1" fill="#3B82F6" />

          {/* Reaching Arm (animated smoothly toward parcel) */}
          <motion.g
            style={{ transformOrigin: "26px 50px" }}
            animate={prefersReducedMotion ? undefined : { rotate: [0, -6, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <path
              d="M 24 46 L 44 68 L 64 66 L 64 75 L 40 78 L 20 56 Z"
              fill="#3B82F6"
            />
            {/* Hand */}
            <circle cx="67" cy="70" r="4.5" fill="#FDBA9A" />
          </motion.g>
        </g>

        {/* ─── CENTER-RIGHT: CUSTOMER HANDING OVER RETURN PARCEL ─── */}
        <g transform="translate(152, 102)">
          {/* Subtle Lean / Handoff Motion */}
          <motion.g
            style={{ transformOrigin: "45px 160px" }}
            animate={prefersReducedMotion ? undefined : { x: [0, -4, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Legs */}
            <path d="M 42 98 L 24 156 L 31 158 L 52 102 Z" fill="#1E293B" />
            <path d="M 52 98 L 62 158 L 69 156 L 60 98 Z" fill="#0F172A" />
            {/* Shoes */}
            <path d="M 22 156 L 32 159 L 21 163 Z" fill="#0B2868" />
            <path d="M 60 156 L 71 158 L 60 163 Z" fill="#0B2868" />

            {/* Torso (Crisp Light-Blue / White Wearaah Top) */}
            <path d="M 40 42 L 60 40 L 63 98 L 41 98 Z" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.2" />
            {/* Subtle Navy Vest/Collar Detail */}
            <path d="M 44 41 L 52 54 L 58 40 Z" fill="#DBEAFE" />

            {/* Head & Hair */}
            <circle cx="48" cy="22" r="10" fill="#FDBA9A" />
            <path
              d="M 44 12 C 55 10 64 18 64 36 L 64 62 L 56 62 L 55 30 C 52 22 44 20 40 20 Z"
              fill="#0B2868"
            />

            {/* Arms Holding & Extending Return Parcel */}
            <motion.g
              style={{ transformOrigin: "48px 50px" }}
              animate={prefersReducedMotion ? undefined : { x: [0, -7, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            >
              {/* Back Arm */}
              <path d="M 44 48 L 20 62 L 10 60 L 10 67 L 23 70 L 48 56 Z" fill="#E2E8F0" />
              {/* Return Parcel Box Being Handed Over */}
              <g transform="translate(-28, 30)">
                <rect x="0" y="0" width="44" height="38" rx="2" fill="url(#parcelFrontGrad)" stroke="#7FA9E6" strokeWidth="1.2" />
                {/* Right Side Shading for 3D Depth */}
                <rect x="33" y="0" width="11" height="38" rx="1" fill="#A5C3EC" />
                {/* Navy Tape */}
                <rect x="14" y="0" width="8" height="16" fill="#0B2868" />
                {/* Minimal Red Return Tag */}
                <rect x="4" y="27" width="13" height="6" rx="1" fill="#E50914" />
              </g>
              {/* Front Arm & Hand */}
              <path d="M 52 48 L 32 68 L 14 66 L 14 73 L 36 76 L 58 55 Z" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1" />
              <circle cx="13" cy="69" r="4" fill="#FDBA9A" />
            </motion.g>
          </motion.g>
        </g>
      </svg>
    </div>
  );
}
