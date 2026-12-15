import Link from "next/link"

export default function OperatorDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-railway-forest">
          Operator Dashboard
        </h2>
        <p className="text-railway-slate">
          Manage your trains, schedules, and view bookings for your trains.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          {
            title: "Manage Trains",
            desc: "Create and update trains with coach/seat layout.",
            href: "/dashboard/operator/trains",
            icon: "🚆",
          },
          {
            title: "Manage Schedules",
            desc: "Create and update train schedules and fares.",
            href: "/dashboard/operator/schedules",
            icon: "📅",
          },
          {
            title: "View Bookings",
            desc: "View bookings for trains you operate.",
            href: "/dashboard/operator/bookings",
            icon: "📋",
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
