"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const footerLinks = {
  Company: ["About", "Contact", "Privacy Policy", "Terms of Service"],
  Support: ["Help Center", "FAQ", "Ticket Status", "Refunds"],
}

export function Footer() {
  const [email, setEmail] = useState("")

  return (
    <footer
      className="bg-railway-forest text-railway-cream border-t border-railway-white/10 bg-[#EFEBE3]"
      aria-label="Footer"
    >
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12 md:mb-16">
          <div className="lg:col-span-5 space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-heading text-railway-cream text-xl font-bold tracking-tight">
                Railway
              </span>
              <span className="font-heading text-railway-amber text-xl font-bold tracking-tight">
                Express
              </span>
            </Link>
            <p className="text-railway-cream/80 text-sm leading-relaxed max-w-md">
              Booking train tickets made simple, fast, and reliable. Journey
              begins with Railway Express.
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                className="w-8 h-8 rounded-lg bg-railway-cream/10 flex items-center justify-center hover:bg-railway-amber hover:text-railway-forest transition-colors text-railway-cream"
                aria-label="Facebook"
              >
                <svg
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 1.859.485 3.607 1.293 5.086l3.873-.968c-.213-1.07-.333-2.227-.333-3.442 0-1.13.116-2.193.314-3.148l2.733.421c.106.617.239 1.195.394 1.72h-2.91c-1.295 0-2.288.84-2.288 2.12v1.028c0 .497.137.952.357 1.323l1.923-.363c.482-.836 1.39-1.425 2.473-1.425 1.472 0 2.181.873 2.181 2.273v3.063c0 1.304-.745 2.348-2.107 2.348h-2.73v5.055h3.697c1.896 0 3.248-.986 3.248-2.597v-3.573h2.21c.968 0 1.842-.35 2.487-.94l1.696-1.727c-1.202-.637-1.997-1.825-1.997-3.204v-2.476c0-1.288.645-2.48 1.787-2.48 1.142 0 1.76.533 1.76 1.443v1.604h2.438l.396-1.604h-2.834c-.024.213-.062.418-.104.613l-2.318.357c-.613-.332-1.444-.537-2.39-.537" />
                </svg>
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-lg bg-railway-cream/10 flex items-center justify-center hover:bg-railway-amber hover:text-railway-forest transition-colors text-railway-cream"
                aria-label="Twitter"
              >
                <svg
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-lg bg-railway-cream/10 flex items-center justify-center hover:bg-railway-amber hover:text-railway-forest transition-colors text-railway-cream"
                aria-label="Instagram"
              >
                <svg
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 0C8.74 0 5.76 1.06 3.215 3.605C1.058 5.762 0 8.74 0 12c0 3.26 1.058 6.238 3.215 8.395C5.76 22.94 8.74 24 12 24s6.24-1.06 8.785-3.605C22.942 18.238 24 15.26 24 12s-1.058-6.238-3.215-8.395C18.24 1.06 15.26 0 12 0zM12 18c-3.314 0-6-2.686-6-6s2.686-6 6-6 6 2.686 6 6-2.686 6-6 6zm0-11c-2.757 0-5 2.243-5 5s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5z" />
                </svg>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-8">
            {Object.entries(footerLinks).map(([category, links]) => (
              <div key={category} className="space-y-3">
                <h3 className="text-sm font-semibold text-railway-cream tracking-tighter uppercase">
                  {category}
                </h3>
                {links.map((link) => (
                  <Link
                    key={link}
                    href="#"
                    className="text-sm text-railway-cream/70 hover:text-railway-amber transition-colors"
                  >
                    {link}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-12 mt-8 lg:mt-0 border-t border-railway-white/10 pt-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            <p className="text-sm text-railway-cream/70 lg:text-base">
              Subscribe for updates and booking offers.
            </p>
            <div className="flex-1 max-w-sm flex gap-2">
              <Label htmlFor="footer-email" className="sr-only">
                Email address
              </Label>
              <Input
                id="footer-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-railway-forest/30 border-railway-white/20 text-railway-cream placeholder-railway-white/40 focus:border-railway-amber focus:ring-railway-amber/50"
              />
              <Button
                variant="amber"
                className="text-railway-forest hover:bg-railway-cream/90"
              >
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 border-t border-railway-white/10">
        <p className="text-sm text-railway-cream/50 text-center">
          © {new Date().getFullYear()} Railway Express. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
