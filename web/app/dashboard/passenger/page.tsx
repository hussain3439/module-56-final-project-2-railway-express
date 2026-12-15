import Link from "next/link"

export default function PassengerDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-railway-forest">
          Passenger Dashboard
        </h2>
        <p className="text-railway-slate">
          Search trains, view your bookings, and manage your profile.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            title: "Search Trains",
            desc: "Find trains by source, destination, and date.",
            href: "/search",
            icon: "🔍",
          },
          {
            title: "My Bookings",
            desc: "View your upcoming and past bookings.",
            href: "/dashboard/passenger/bookings",
            icon: "🎫",
          },
          {
            title: "Profile",
            desc: "Manage your personal information.",
            href: "/dashboard/passenger/profile",
            icon: "👤",
          },
        ].map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="bg-railway-white p-6 rounded-2xl border border-railway-forest/10 hover:border-railway-forest/30 hover:shadow-md transition-colors flex flex-col gap-3 items-start"
          >
            <span className="text-2xl">{card.icon}</span>
            <h3 className="font-heading text-lg font-bold text-railway-forest">
              {card.title}
            </h3>
            <p className="text-railway-slate text-sm">{card.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
