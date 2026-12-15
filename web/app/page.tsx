import { Hero } from "@/components/shared/banner/Hero"
import Navbar from "@/components/shared/Navbar"
import { Footer } from "@/components/shared/Footer"

const features = [
  {
    icon: "💺",
    title: "Never overbooked",
    description:
      "Every seat's reserved temporarily, so two people can never buy the last one.",
  },
  {
    icon: "🔒",
    title: "Secure payments",
    description:
      "Card and mobile banking payments go through SSLCommerz and are verified on our server.",
  },
  {
    icon: "📱",
    title: "Paperless tickets",
    description:
      "Your PNR ticket lands in your account. Print it or show it on your phone.",
  },
]

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />

        {/* Green features section exactly like the design screenshot */}
        <section className="bg-[#0E5A4E] text-white py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              {/* Left: heading */}
              <div className="lg:col-span-4 space-y-6">
                <h2 className="font-heading text-3xl font-extrabold tracking-tight leading-tight">
                  Built so the seat you pay for is{" "}
                  <span className="block">the seat you get.</span>
                </h2>
                <p className="text-[#0E5A4E]/20 text-lg leading-relaxed">
                  This promises behind every booking.
                </p>
              </div>

              {/* Right: feature cards */}
              <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                {features.map((feature) => (
                  <div
                    key={feature.title}
                    className="bg-[#107066]/40 p-6 rounded-2xl border border-white/10 flex flex-col gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{feature.icon}</span>
                      <h3 className="font-heading text-lg font-bold">{feature.title}</h3>
                    </div>
                    <p className="text-[#0E5A4E]/20 text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
