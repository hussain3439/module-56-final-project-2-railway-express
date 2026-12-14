"use client"

import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { SearchForm } from "../search-form/SearchForm"
import { BannerImage } from "./BannerImage"

// Simple fade-up animation reused for each element
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay },
})

export function Hero() {
  return (
    <section aria-label="Hero section" className="bg-railway-cream relative overflow-hidden px-4 py-10 md:py-16 lg:py-24">
      {/* Decorative glow circle */}
      <div
        aria-hidden="true"
        className="bg-railway-amber/20 pointer-events-none absolute -top-24 -left-24 size-96 rounded-full blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl gap-8 lg:grid-cols-2 lg:items-center lg:gap-x-12">
        {/* Left: text content */}
        <div className="space-y-5 text-center lg:text-left lg:row-start-1">
          <motion.div {...fadeUp()}>
            <Badge className="bg-railway-white text-railway-forest hover:bg-railway-white gap-2 shadow-sm">
              <span className="bg-railway-amber size-1.5 animate-pulse rounded-full" aria-hidden="true" />
              Now booking online
            </Badge>
          </motion.div>

          <motion.h1
            {...fadeUp(0.1)}
            className="text-railway-forest font-heading text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
          >
            Journey Begins with <span className="block">Railway Express</span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.2)}
            className="text-railway-slate mx-auto max-w-md text-lg lg:mx-0"
          >
            Find and book your next train in seconds. Pick your stations, choose a date, and go.
          </motion.p>
        </div>

        {/* Right: train image */}
        <motion.div {...fadeUp(0.25)} className="lg:row-start-1 lg:col-start-2">
          <BannerImage />
        </motion.div>

        {/* Search form: below text on desktop, below image on mobile */}
        <motion.div
          {...fadeUp(0.35)}
          className="mx-auto w-full max-w-xl lg:row-start-2 lg:col-start-1 lg:mx-0"
        >
          <SearchForm />
        </motion.div>
      </div>
    </section>
  )
}
