import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function ShippingPolicyAnimation() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="w-full overflow-hidden rounded-xl bg-[#F8FAFC] border border-neutral-200/80">
      <svg
        viewBox="0 0 460 320"
        role="img"
        aria-label="Animated Wearaah shipping illustration showing a branded delivery van, dispatch route across India, and packed shipping boxes"
        className="w-full h-auto block select-none"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
      >
        <defs>
          <linearGradient id="shipSceneBg" x1="0" y1="0" x2="460" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F4F8FE" />
          </linearGradient>

          <linearGradient id="shipGroundGrad" x1="35" y1="265" x2="425" y2="295" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#102A55" />
            <stop offset="100%" stopColor="#123A8C" />
          </linearGradient>

          <linearGradient id="routeCardGrad" x1="250" y1="26" x2="424" y2="174" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EFF5FD" />
          </linearGradient>

          <linearGradient id="vanBodyGrad" x1="48" y1="138" x2="215" y2="246" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E6EFFB" />
          </linearGradient>

          <linearGradient id="shipBoxFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCE9FA" />
            <stop offset="100%" stopColor="#BFD5F4" />
          </linearGradient>
        </defs>

        {/* Clean White / Light-Blue Background */}
        <rect x="0" y="0" width="460" height="320" fill="url(#shipSceneBg)" />

        {/* Subtle Architectural / Warehouse Backdrop */}
        <g opacity="0.55">
          <rect x="34" y="106" width="44" height="156" rx="4" fill="#E6EEF9" />
          <rect x="86" y="88" width="52" height="174" rx="4" fill="#DCE7F7" />
          <rect x="146" y="114" width="38" height="148" rx="4" fill="#E6EEF9" />
        </g>

        {/* Deep Navy Ground Platform Oval */}
        <ellipse cx="228" cy="272" rx="194" ry="27" fill="url(#shipGroundGrad)" />

        {/* Subtle Road Dashed Line on Ground */}
        <line
          x1="54"
          y1="267"
          x2="402"
          y2="267"
          stroke="#60A5FA"
          strokeWidth="2"
          strokeDasharray="10 10"
          opacity="0.55"
        />

        {/* Top-Left Status Pill */}
        <g transform="translate(24, 22)">
          <rect x="0" y="0" width="166" height="28" rx="14" fill="#FFFFFF" stroke="#D5E1F3" strokeWidth="1.2" />
          <motion.circle
            cx="16"
            cy="14"
            r="4"
            fill="#E50914"
            style={{ transformOrigin: "16px 14px" }}
            animate={prefersReducedMotion ? undefined : { scale: [1, 1.35, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
          />
          <text
            x="28"
            y="17.5"
            fill="#102A55"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="0.8"
            fontFamily="sans-serif"
          >
            PAN-INDIA SHIPPING
          </text>
        </g>

        {/* ─── RIGHT: DISPATCH & ROUTE TRACKING CARD ─── */}
        <g transform="translate(256, 28)">
          {/* Card Shadow */}
          <rect x="4" y="4" width="174" height="142" rx="14" fill="#102A55" opacity="0.07" />
          <rect
            x="0"
            y="0"
            width="174"
            height="142"
            rx="14"
            fill="url(#routeCardGrad)"
            stroke="#D6E3F5"
            strokeWidth="1.2"
          />

          {/* Card Header */}
          <rect x="14" y="14" width="84" height="18" rx="9" fill="#102A55" />
          <text
            x="56"
            y="26"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8"
            fontWeight="700"
            letterSpacing="0.7"
            fontFamily="sans-serif"
          >
            24–48H DISPATCH
          </text>
          <circle cx="154" cy="23" r="4" fill="#DBEAFE" />
          <circle cx="154" cy="23" r="2" fill="#102A55" />

          {/* Route Map Visual */}
          <rect x="14" y="42" width="146" height="64" rx="10" fill="#FFFFFF" stroke="#E2EBF8" strokeWidth="1" />

          {/* Curved Route Path from Jaipur Hub to Doorstep */}
          <path
            d="M 32 86 C 58 54, 108 94, 140 60"
            stroke="#CBDDF6"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />

          {/* Animated Moving Parcel Dot along Route */}
          <motion.circle
            cx="32"
            cy="86"
            r="4.5"
            fill="#E50914"
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    cx: [32, 68, 104, 140],
                    cy: [86, 68, 76, 60],
                  }
            }
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Origin Hub Pin (Jaipur) */}
          <circle cx="32" cy="86" r="6" fill="#102A55" />
          <circle cx="32" cy="86" r="2.5" fill="#FFFFFF" />

          {/* Destination Pin */}
          <circle cx="140" cy="60" r="6" fill="#3B82F6" />
          <path d="M 137.5 60 L 139.2 61.8 L 142.8 58.2" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Bottom Metrics Row */}
          <text x="16" y="123" fill="#102A55" fontSize="9.5" fontWeight="800" fontFamily="sans-serif">
            19,000+ PIN CODES
          </text>
          <text x="16" y="134" fill="#64748B" fontSize="8" fontWeight="600" fontFamily="sans-serif">
            Free shipping above ₹999
          </text>
        </g>

        {/* ─── STACKED DISPATCH PARCEL BOXES (BOTTOM RIGHT) ─── */}
        <g transform="translate(278, 190)">
          {/* Back Box */}
          <rect x="34" y="0" width="66" height="44" rx="2" fill="#E3EEFC" stroke="#B6CEF0" strokeWidth="1.1" />
          <rect x="61" y="0" width="12" height="17" fill="#102A55" opacity="0.88" />

          {/* Front Left Box */}
          <rect x="0" y="20" width="62" height="58" rx="2" fill="url(#shipBoxFront)" stroke="#9ABCEB" strokeWidth="1.2" />
          <rect x="25" y="20" width="12" height="24" fill="#102A55" />
          <rect x="7" y="62" width="22" height="9" rx="1.5" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="0.8" />
          <circle cx="12" cy="66.5" r="1.8" fill="#E50914" />
          <line x1="16" y1="66.5" x2="26" y2="66.5" stroke="#102A55" strokeWidth="1.3" strokeLinecap="round" />

          {/* Front Right Wide Box */}
          <rect x="54" y="34" width="76" height="44" rx="2" fill="#D5E5FA" stroke="#9ABCEB" strokeWidth="1.2" />
          <rect x="54" y="34" width="12" height="44" fill="#BDD4F5" />
          <rect x="73" y="62" width="24" height="8" rx="1.5" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="0.8" />
          <line x1="77" y1="66" x2="93" y2="66" stroke="#102A55" strokeWidth="1.3" strokeLinecap="round" />
        </g>

        {/* ─── LEFT/CENTER: WEARAAH EXPRESS DELIVERY VAN ─── */}
        <g transform="translate(36, 134)">
          {/* Animated Speed Trails Behind Van */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { opacity: [0.35, 0.9, 0.35], x: [0, -8, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <line x1="-10" y1="34" x2="12" y2="34" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="-18" y1="50" x2="8" y2="50" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="-6" y1="66" x2="14" y2="66" stroke="#BFDBFE" strokeWidth="2" strokeLinecap="round" />
          </motion.g>

          {/* Van Body with Gentle Suspension Bounce */}
          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, -2.5, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            {/* Cargo Box */}
            <rect
              x="16"
              y="10"
              width="126"
              height="86"
              rx="10"
              fill="url(#vanBodyGrad)"
              stroke="#9ABCEB"
              strokeWidth="1.4"
            />
            {/* Navy Cargo Stripe */}
            <rect x="16" y="72" width="126" height="12" fill="#102A55" />
            {/* Branded Wearaah Badge on Cargo Side */}
            <rect x="34" y="26" width="88" height="32" rx="6" fill="#102A55" />
            <text
              x="78"
              y="46"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11.5"
              fontWeight="800"
              letterSpacing="1.6"
              fontFamily="sans-serif"
            >
              WEARAAH
            </text>
            {/* Minimal Red Accent Tag */}
            <rect x="34" y="26" width="6" height="32" rx="2" fill="#E50914" />

            {/* Cab */}
            <path
              d="M 142 32 H 178 C 186 32 192 38 196 48 L 204 68 C 206 72 206 78 206 84 V 96 H 142 V 32 Z"
              fill="#102A55"
            />
            {/* Windshield */}
            <path
              d="M 150 40 H 176 C 181 40 185 44 188 51 L 193 64 H 150 V 40 Z"
              fill="#DBEAFE"
            />
            {/* Windshield Shine */}
            <line x1="158" y1="45" x2="170" y2="59" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
            {/* Headlight & Bumper */}
            <rect x="198" y="72" width="8" height="8" rx="2" fill="#FDE68A" />
            <rect x="14" y="92" width="194" height="8" rx="4" fill="#1E3A8A" />
          </motion.g>

          {/* Back Wheel */}
          <g transform="translate(56, 102)">
            <motion.g
              style={{ transformOrigin: "0px 0px" }}
              animate={prefersReducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
            >
              <circle cx="0" cy="0" r="17" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="0" cy="0" r="8" fill="#DBEAFE" />
              <line x1="-6" y1="0" x2="6" y2="0" stroke="#102A55" strokeWidth="1.8" />
              <line x1="0" y1="-6" x2="0" y2="6" stroke="#102A55" strokeWidth="1.8" />
            </motion.g>
          </g>

          {/* Front Wheel */}
          <g transform="translate(172, 102)">
            <motion.g
              style={{ transformOrigin: "0px 0px" }}
              animate={prefersReducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
            >
              <circle cx="0" cy="0" r="17" fill="#0F172A" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="0" cy="0" r="8" fill="#DBEAFE" />
              <line x1="-6" y1="0" x2="6" y2="0" stroke="#102A55" strokeWidth="1.8" />
              <line x1="0" y1="-6" x2="0" y2="6" stroke="#102A55" strokeWidth="1.8" />
            </motion.g>
          </g>
        </g>
      </svg>
    </div>
  );
}
