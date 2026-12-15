import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"

type ErrorPageProps = {
  code: string
  title: string
  description: string
  icon: LucideIcon
}

export function ErrorPage({ code, title, description, icon: Icon }: ErrorPageProps) {
  return (
    <div className="bg-railway-cream relative flex min-h-svh items-center justify-center overflow-hidden px-4">
      {/* পেছনের ঝাপসা রঙের গোলক (শুধু সাজসজ্জা) */}
      <div className="bg-railway-amber/30 absolute -top-24 -left-24 size-96 rounded-full blur-3xl" />
      <div className="bg-railway-forest/20 absolute -right-24 -bottom-24 size-96 rounded-full blur-3xl" />

      {/* মাঝের কার্ড */}
      <div className="bg-railway-white/70 relative flex w-full max-w-md flex-col items-center gap-5 rounded-3xl border p-10 text-center shadow-xl backdrop-blur-xl">
        {/* আইকন */}
        <div className="bg-railway-forest text-railway-white flex size-16 items-center justify-center rounded-2xl shadow-lg">
          <Icon className="size-8" />
        </div>

        {/* বড় কোড */}
        <h1 className="from-railway-forest to-railway-amber bg-gradient-to-r bg-clip-text font-heading text-8xl font-extrabold tracking-tight text-transparent">
          {code}
        </h1>

        <div className="space-y-2">
          <h2 className="text-railway-forest text-xl font-semibold">{title}</h2>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>

        {/* বাটন */}
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/" className={buttonVariants()}>
            Go home
          </Link>
          <Link href="/login" className={buttonVariants({ variant: "outline" })}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  )
}