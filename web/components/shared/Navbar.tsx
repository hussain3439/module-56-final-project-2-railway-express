"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Menu } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { signOut, useSession } from "@/lib/auth-client"

// নেভিগেশন লিংকগুলো একটা array-তে রাখলাম
const navLinks = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search trains" },
  { href: "/routes", label: "Popular routes" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/help", label: "Help" },
]

type AuthButtonsProps = {
  onAction?: () => void
}

// ডেস্কটপ আর মোবাইল দুই জায়গাতেই এটা ব্যবহার হবে
function AuthButtons({ onAction }: AuthButtonsProps) {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  async function handleSignOut() {
    const { error } = await signOut()

    if (error) {
      toast.error(error.message || "Sign out failed!")
      return
    }

    onAction?.()
    toast.success("Signed out successfully!")
    router.push("/login")
    router.refresh()
  }

  // session লোড হওয়ার সময়
  if (isPending) {
    return <Skeleton className="h-9 w-full md:w-36" />
  }

  // login করা থাকলে
  if (session) {
    const user = session.user

    return (
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
        <Link
          href={`/dashboard/${user.role ?? "passenger"}`}
          onClick={onAction}
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          Dashboard
        </Link>

        <div className="flex items-center justify-center gap-2">
          <Avatar>
            <AvatarImage src={user.image ?? undefined} alt={user.name} />
            <AvatarFallback className="bg-railway-amber text-railway-forest font-bold">
              {user.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="text-railway-slate text-sm font-medium md:hidden lg:block">
            {user.name}
          </span>
        </div>

        <Button variant="outline" size="sm" onClick={handleSignOut}>
          Sign out
        </Button>
      </div>
    )
  }

  // login করা না থাকলে
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
      <Link
        href="/login"
        onClick={onAction}
        className={buttonVariants({ variant: "ghost", size: "sm" })}
      >
        Login
      </Link>
      <Link
        href="/register"
        onClick={onAction}
        className={buttonVariants({
          size: "sm",
          className: "bg-railway-forest text-railway-white hover:bg-railway-forest/90",
        })}
      >
        Sign up
      </Link>
    </div>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false) // শুধু মোবাইল মেনুর জন্য

  return (
    <nav className="border-railway-forest/10 bg-railway-white/95 sticky top-0 z-40 border-b backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:h-16 md:px-8">
        {/* ১. ব্র্যান্ড লোগো */}
        <Link href="/" className="flex items-center gap-2">
          <span className="bg-railway-forest text-railway-white flex h-8 w-8 items-center justify-center rounded-md text-sm font-bold">
            F
          </span>
          <span className="text-railway-forest font-heading text-xl font-bold tracking-tight">
            FelTo Bondhu
          </span>
        </Link>

        {/* ২. ডেস্কটপ মেনু */}
        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-railway-slate hover:text-railway-forest rounded-md px-3 py-2 text-sm transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* ৩. ডান দিক */}
        <div className="hidden items-center md:flex">
          <AuthButtons />
        </div>

        {/* ৪. হ্যামবার্গার বাটন (শুধু মোবাইল) */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open menu"
          onClick={() => setOpen(true)}
        >
          <Menu className="text-railway-forest size-6" />
        </Button>
      </div>

      {/* ৫. মোবাইল মেনু */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="bg-railway-white">
          <SheetHeader className="border-railway-forest/10 border-b">
            <SheetTitle className="text-railway-forest font-heading">Menu</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-1 px-4 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-railway-slate hover:text-railway-forest hover:bg-railway-cream/50 rounded-md px-3 py-2 text-sm transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="border-railway-forest/10 mt-4 border-t pt-4">
              <AuthButtons onAction={() => setOpen(false)} />
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  )
}