"use client"

import { motion } from "framer-motion"
import { SearchForm } from "../search-form/SearchForm"
import Image from "next/image"

// পেমেন্ট মেথড আইকনের তালিকা (বিজনেস কালারস alongside)
const paymentMethods = [
  { name: "bKash", color: "#F78417" },
  { name: "Nagad", color: "#1A73E8" },
  { name: "Visa", color: "#1A1F71" },
  { name: "Mastercard", color: "#F05038" },
  { name: "Rocket", color: "#00A3E1" },
]

export function Hero() {
  return (
    <section aria-label="Hero section" className="text-white relative overflow-hidden">
      {/* ট্রেনের উইন্ডো ব্যাকগ্রাউন্ড ইমেজ */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/banner.jpg"
          alt="View from a train window"
          fill
          sizes="100vw"
          loading="eager"
          className="object-cover"
        />

        {/* গ্রেডিয়েন্ট ব্লার: বামে ব্লার, ডানে পরিষ্কার */}
        <div className="absolute inset-0 [mask-image:linear-gradient(to_right,black_30%,transparent_75%)] backdrop-blur-md" />

        {/* রঙের গ্রেডিয়েন্ট: লেখা পড়তে সুবিধা হবে */}
        <div className="from-railway-forest/90 via-railway-forest/50 absolute inset-0 bg-linear-to-r to-transparent" />

        {/* নিচের দিকে হালকা ফেড */}
        <div className="from-railway-forest/80 absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 md:py-24 lg:py-32">
        {/* тааগলাইন ও হেডলাইন */}
        <div className="bg-railway-white/10 border-railway-white/20 rounded-lg px-3 py-1.5 backdrop-blur-sm mx-auto max-w-2xl space-y-6 text-center md:max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="bg-railway-amber text-railway-forest inline-block rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase">
              Bangladesh Railway Express
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-railway-white font-heading text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl md:text-5xl lg:text-6xl"
          >
            Book your Bangladesh train seat in minutes.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-railway-white/90 mx-auto max-w-md text-lg leading-relaxed sm:text-xl"
          >
            Compare intercity trains, live seats in every class and pay
            securely. No hustle at the counter.
          </motion.p>
        </div>

        {/* পেমেন্ট মেথড আইকন */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mx-auto flex max-w-md flex-wrap justify-center gap-4 py-8 md:py-12"
        >
          {paymentMethods.map((method) => (
            <div
              key={method.name}
              className="bg-railway-white/10 border-railway-white/20 flex items-center gap-2 rounded-lg border px-3 py-1.5 backdrop-blur-sm"
            >
              <span
                className="h-5 w-5 rounded-full"
                style={{ backgroundColor: method.color }}
                aria-hidden="true"
              />
              <span className="text-railway-white text-xs font-medium">
                {method.name}
              </span>
            </div>
          ))}
        </motion.div>

        {/* বুকিং ফর্ম কার্ড */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mx-auto w-full max-w-4xl"
        >
          <SearchForm />
        </motion.div>
      </div>
    </section>
  )
}
