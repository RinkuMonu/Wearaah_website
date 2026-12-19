import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function TrackingRiderAnimation() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="w-full overflow-hidden rounded-xl bg-[#F8FAFC] border border-neutral-200/80">
      <svg
        viewBox="0 0 420 300"
        role="img"
        aria-label="Animated Wearaah delivery rider on a scooter delivering an order"
        className="w-full h-auto block select-none"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
      >
        <defs>
          <linearGradient id="riderBgGrad" x1="0" y1="0" x2="420" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F0F5FC" />
          </linearGradient>
          <clipPath id="roadClip">
            <rect x="24" y="230" width="372" height="24" rx="4" />
          </clipPath>
          <clipPath id="trailClip">
            <rect x="16" y="70" width="388" height="170" />
          </clipPath>
        </defs>

        {/* Clean White / Light-Blue Background */}
        <rect x="0" y="0" width="420" height="300" fill="url(#riderBgGrad)" />

        {/* Subtle Background Clouds / City Silhouette */}
        <g opacity="0.55">
          <rect x="44" y="136" width="30" height="98" rx="4" fill="#E2EBF8" />
          <rect x="82" y="116" width="38" height="118" rx="4" fill="#DBE6F6" />
          <rect x="296" y="128" width="34" height="106" rx="4" fill="#E2EBF8" />
          <rect x="338" y="106" width="40" height="128" rx="4" fill="#DBE6F6" />
        </g>

        {/* Top-Left Live Status Pill */}
        <g transform="translate(26, 24)">
          <rect x="0" y="0" width="144" height="28" rx="14" fill="#FFFFFF" stroke="#D5E1F3" strokeWidth="1.2" />
          <motion.circle
            cx="16"
            cy="14"
            r="4.5"
            fill="#E50914"
            animate={prefersReducedMotion ? undefined : { scale: [1, 1.35, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
          <text
            x="28"
            y="18"
            fill="#0B2868"
            fontSize="10"
            fontWeight="700"
            letterSpacing="0.8"
            fontFamily="sans-serif"
          >
            OUT FOR DELIVERY
          </text>
        </g>

        {/* Top-Right Destination Pin Indicator */}
        <g transform="translate(342, 22)">
          <motion.circle
            cx="24"
            cy="24"
            r="20"
            fill="#DBEAFE"
            animate={prefersReducedMotion ? undefined : { scale: [0.92, 1.12, 0.92], opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          />
          <path
            d="M24 10C17.92 10 13 14.92 13 21C13 28.9 24 39 24 39C24 39 35 28.9 35 21C35 14.92 30.08 10 24 10Z"
            fill="#0B2868"
          />
          <circle cx="24" cy="21" r="4" fill="#FFFFFF" />
        </g>

        {/* Light-Blue Motion Trails Behind Scooter */}
        <g clipPath="url(#trailClip)">
          <motion.g
            animate={prefersReducedMotion ? undefined : { x: [0, -64] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
          >
            <line x1="65" y1="152" x2="122" y2="152" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" />
            <line x1="42" y1="170" x2="108" y2="170" stroke="#BFDBFE" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="78" y1="188" x2="118" y2="188" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="129" y1="152" x2="186" y2="152" stroke="#93C5FD" strokeWidth="3" strokeLinecap="round" opacity="0" />
          </motion.g>
        </g>

        {/* Road Line & Seamless Moving Dashes */}
        <line x1="24" y1="234" x2="396" y2="234" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
        <g clipPath="url(#roadClip)">
          <motion.g
            animate={prefersReducedMotion ? undefined : { x: [0, -72] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
          >
            {[0, 72, 144, 216, 288, 360, 432].map((x) => (
              <rect key={x} x={x} y="242" width="38" height="3.5" rx="1.75" fill="#93C5FD" />
            ))}
          </motion.g>
        </g>

        {/* Ground Shadow Under Scooter */}
        <motion.ellipse
          cx="216"
          cy="236"
          rx="76"
          ry="6"
          fill="#0B2868"
          opacity="0.12"
          animate={prefersReducedMotion ? undefined : { scaleX: [1, 0.94, 1], opacity: [0.12, 0.09, 0.12] }}
          transition={{ duration: 0.85, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "216px 236px" }}
        />

        {/* ── SCOOTER & RIDER GROUP (Subtle natural riding bounce & lean) ── */}
        <motion.g
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  y: [0, -2.5, 0],
                  rotate: [-0.5, 0.6, -0.5],
                }
          }
          transition={{ duration: 0.85, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "215px 210px" }}
        >
          {/* Rear Delivery Box (Wearaah Navy + Red Accent Strip + W Emblem) */}
          <rect x="122" y="122" width="52" height="44" rx="7" fill="#0B2868" />
          <rect x="122" y="130" width="52" height="5" fill="#E50914" />
          <rect x="127" y="141" width="42" height="14" rx="3" fill="#FFFFFF" opacity="0.95" />
          <text
            x="148"
            y="150.5"
            textAnchor="middle"
            fill="#0B2868"
            fontSize="7"
            fontWeight="800"
            letterSpacing="0.4"
            fontFamily="sans-serif"
          >
            WEARAAH
          </text>

          {/* Scooter Rear Frame & Floorboard */}
          <path
            d="M140 182 C142 168, 162 164, 184 166 L224 198 L244 198 L254 152 L274 152 L284 202 L262 214 L152 214 Z"
            fill="#133A8A"
          />
          <path d="M180 202 H248 L244 214 H174 Z" fill="#0B2868" />
          {/* Tail Light (Red Accent) */}
          <rect x="136" y="172" width="7" height="10" rx="3" fill="#E50914" />

          {/* Scooter Seat */}
          <path d="M168 164 C178 158, 206 158, 214 166 L166 168 Z" fill="#0F172A" />

          {/* Scooter Front Shield & Handlebar + Headlight */}
          <path d="M250 132 L268 132 L282 204 L264 204 Z" fill="#0B2868" />
          <rect x="242" y="126" width="26" height="8" rx="4" fill="#1E293B" />
          <ellipse cx="272" cy="144" rx="6" ry="8" fill="#DBEAFE" />
          <path d="M278 140 L310 134 L310 154 L278 148 Z" fill="#93C5FD" opacity="0.35" />

          {/* Front Mudguard */}
          <path d="M248 192 C258 180, 286 180, 294 196 L252 198 Z" fill="#1E40AF" />

          {/* Rider Legs & Boots */}
          <path d="M192 166 L222 174 L218 205 L204 205 L206 182 L184 176 Z" fill="#1E293B" />
          <rect x="202" y="203" width="22" height="8" rx="4" fill="#0F172A" />

          {/* Rider Torso (Navy Jacket + White Collar Accent) */}
          <path
            d="M186 118 C196 108, 218 112, 224 128 L216 166 L184 164 Z"
            fill="#0B2868"
          />
          <path d="M204 114 L216 118 L210 128 Z" fill="#FFFFFF" />

          {/* Rider Arm Reaching Handlebar */}
          <path
            d="M210 124 L236 134 L250 130"
            stroke="#1E40AF"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="250" cy="130" r="5" fill="#F1C2A0" />

          {/* Rider Head & Helmet */}
          <circle cx="212" cy="96" r="14" fill="#F1C2A0" />
          <path
            d="M196 96 C196 81, 214 74, 228 84 C232 90, 232 98, 224 100 L198 100 Z"
            fill="#0B2868"
          />
          {/* Helmet Visor & Red Stripe */}
          <path d="M216 88 H230 C231 94, 228 98, 222 98 H216 Z" fill="#BFDBFE" />
          <path d="M200 84 Q212 78 224 84" stroke="#E50914" strokeWidth="2.5" strokeLinecap="round" />

          {/* ── REAR WHEEL (Rotating Spokes) ── */}
          <g transform="translate(168, 212)">
            <circle cx="0" cy="0" r="22" fill="#1E293B" />
            <circle cx="0" cy="0" r="14" fill="#FFFFFF" />
            <motion.g
              animate={prefersReducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
            >
              <line x1="-11" y1="0" x2="11" y2="0" stroke="#0B2868" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="0" y1="-11" x2="0" y2="11" stroke="#0B2868" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="0" cy="0" r="4.5" fill="#0B2868" />
            </motion.g>
          </g>

          {/* ── FRONT WHEEL (Rotating Spokes) ── */}
          <g transform="translate(274, 212)">
            <circle cx="0" cy="0" r="22" fill="#1E293B" />
            <circle cx="0" cy="0" r="14" fill="#FFFFFF" />
            <motion.g
              animate={prefersReducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 0.75, repeat: Infinity, ease: "linear" }}
            >
              <line x1="-11" y1="0" x2="11" y2="0" stroke="#0B2868" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="0" y1="-11" x2="0" y2="11" stroke="#0B2868" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="0" cy="0" r="4.5" fill="#0B2868" />
            </motion.g>
          </g>
        </motion.g>
      </svg>
    </div>
  );
}
