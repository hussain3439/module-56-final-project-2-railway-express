import { Hero } from "@/components/shared/banner/Hero"
import Navbar from "@/components/shared/Navbar"
import { Footer } from "@/components/shared/Footer"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
      </main>
      <Footer />
    </div>
  )
}
