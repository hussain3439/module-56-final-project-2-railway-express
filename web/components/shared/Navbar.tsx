"use client" // useState ব্যবহার করছি, তাই এটা লাগবে

import { useState } from "react"
import Link from "next/link"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

// নেভিগেশন লিংকগুলো একটা array-তে রাখলাম, যাতে বারবার না লিখতে হয়
const navLinks = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search" },
]

// TODO: পরে BetterAuth session দিয়ে এই mock বদলাবো
const isLoggedIn = false
const user = { name: "Jane", role: "passenger" }

export default function Navbar() {
  // মোবাইল মেনু খোলা না বন্ধ, সেটা এই state বলে দেয়
  const [open, setOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-40 border-b bg-white">
      {/* উচ্চতা: মোবাইলে h-14 (56px), ডেস্কটপে h-16 (64px) */}
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 md:h-16">
        {/* ১. ব্র্যান্ড */}
        <Link href="/" className="font-heading text-xl font-bold text-railway-forest">
          Railway Express
        </Link>

        {/* ২. ডেস্কটপ মেনু: মোবাইলে hidden, md থেকে দেখা যাবে */}
        <div className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-railway-slate hover:text-railway-forest"
            >
              {link.label}
            </Link>
          ))}

          {isLoggedIn ? (
            <>
              <Link
                href={`/dashboard/${user.role}`}
                className="text-sm text-railway-slate hover:text-railway-forest"
              >
                Dashboard
              </Link>
              {/* ইউজারের নামের প্রথম অক্ষর */}
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-railway-cream text-sm font-bold text-railway-forest">
                {user.name[0]}
              </span>
              <Button variant="outline" size="sm">
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="text-sm text-railway-slate hover:text-railway-forest"
              >
                Login
              </Link>
              <Button size="sm" className="bg-railway-amber text-railway-forest hover:bg-railway-amber/90">
                Register
              </Button>
            </>
          )}
        </div>

        {/* ৩. হ্যামবার্গার বাটন: শুধু মোবাইলে দেখা যাবে */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
        >
          <Menu className="size-6" />
        </Button>
      </div>

      {/* ৪. মোবাইল মেনু (Sheet): ডান দিক থেকে স্লাইড করে আসে */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle className="text-railway-forest">Menu</SheetTitle>
          </SheetHeader>

          <div className="flex flex-col gap-4 px-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)} // লিংকে ক্লিক করলে মেনু বন্ধ
                className="text-railway-slate hover:text-railway-forest"
              >
                {link.label}
              </Link>
            ))}

            {isLoggedIn ? (
              <>
                <Link
                  href={`/dashboard/${user.role}`}
                  onClick={() => setOpen(false)}
                  className="text-railway-slate hover:text-railway-forest"
                >
                  Dashboard
                </Link>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  onClick={() => setOpen(false)}
                  className="text-railway-slate hover:text-railway-forest"
                >
                  Login
                </Link>
                <Button
                  onClick={() => setOpen(false)}
                  className="bg-railway-amber text-railway-forest hover:bg-railway-amber/90"
                >
                  Register
                </Button>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  )
}