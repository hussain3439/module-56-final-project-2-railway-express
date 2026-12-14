"use client"

import { motion } from "framer-motion"

export function BannerImage() {
  return (
    // ধীরে ধীরে উপর-নিচ ভাসবে। easeInOut দিলে নরম লাগে
    <motion.div
      animate={{ y: [0, -10, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      className="mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-md"
    >
      <svg
        viewBox="0 0 400 220"
        role="img"
        aria-label="Modern train on tracks"
        className="h-auto w-full drop-shadow-xl"
      >
        {/* রেললাইন */}
        <rect x="10" y="182" width="380" height="6" rx="3" className="fill-railway-forest/30" />

        {/* ট্রেনের বডি */}
        <path
          d="M40 150 V90 a30 30 0 0 1 30-30 H270 a60 60 0 0 1 60 60 V150 a10 10 0 0 1-10 10 H50 a10 10 0 0 1-10-10Z"
          className="fill-railway-forest"
        />

        {/* জানালা */}
        <rect x="65" y="85" width="40" height="32" rx="6" className="fill-railway-cream" />
        <rect x="115" y="85" width="40" height="32" rx="6" className="fill-railway-cream" />
        <rect x="165" y="85" width="40" height="32" rx="6" className="fill-railway-cream" />
        <rect x="215" y="85" width="40" height="32" rx="6" className="fill-railway-cream" />
        <rect x="265" y="85" width="45" height="32" rx="6" className="fill-railway-cream" />

        {/* অ্যাম্বার স্ট্রাইপ ও হেডলাইট */}
        <rect x="40" y="130" width="290" height="8" className="fill-railway-amber" />
        <circle cx="320" cy="150" r="5" className="fill-railway-amber" />

        {/* চাকা */}
        {[90, 160, 230, 290].map((x) => (
          <g key={x}>
            <circle cx={x} cy="170" r="14" className="fill-railway-slate" />
            <circle cx={x} cy="170" r="5" className="fill-railway-cream" />
          </g>
        ))}
      </svg>
    </motion.div>
  )
}