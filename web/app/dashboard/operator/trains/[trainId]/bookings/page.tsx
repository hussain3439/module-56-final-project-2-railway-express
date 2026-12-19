import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getTrainBookingsAction } from "@/lib/actions/booking"


const statusStyle: Record<string, string> = {
  unpaid: "bg-yellow-100 text-yellow-800",
  paid: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
}

const filters = ["all", "paid", "unpaid", "cancelled"]

export default async function TrainBookingsPage({params, searchParams}: {
  params: Promise<{ trainId: string }>
  searchParams: Promise<{ status?: string }>
}) {
  // Next.js 16-এ params আর searchParams Promise, তাই await লাগে
  const { trainId } = await params
  const { status = "all" } = await searchParams

  const { train, bookings } = await getTrainBookingsAction(trainId)

  // status অনুযায়ী গোনা
  const paid = bookings.filter((b) => b.status === "paid")
  const unpaid = bookings.filter((b) => b.status === "unpaid")
  const cancelled = bookings.filter((b) => b.status === "cancelled")

  const totalPassengers = bookings.reduce((sum, b) => sum + b.passengers, 0)
  const paidRevenue = paid.reduce((sum, b) => sum + b.fare * b.passengers, 0)

  // URL-এর ?status= অনুযায়ী তালিকা ছাঁকা
  const visible = status === "all" ? bookings : bookings.filter((b) => b.status === status)

  const cards = [
    { label: "Total bookings", value: bookings.length },
    { label: "Paid", value: paid.length },
    { label: "Unpaid", value: unpaid.length },
    { label: "Cancelled", value: cancelled.length },
    { label: "Total passengers", value: totalPassengers },
    { label: "Paid revenue (BDT)", value: paidRevenue },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-railway-forest">
          {train.name} ({train.trainNumber})
        </h1>
        <p className="text-railway-slate">
          {train.origin} → {train.destination}
        </p>
      </div>

      {/* summary card */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <p className="text-xs text-railway-slate">{c.label}</p>
              <p className="text-2xl font-bold text-railway-forest">{c.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* filter */}
      <div className="flex gap-2">
        {filters.map((f) => (
          <Link key={f} href={`?status=${f}`}>
            <Button variant={status === f ? "amber" : "outline"} size="sm" className="capitalize">
              {f}
            </Button>
          </Link>
        ))}
      </div>

      {/* table */}
      <Card>
        <CardHeader>
          <CardTitle>Bookings ({visible.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {visible.length === 0 ? (
            <p className="py-8 text-center text-sm text-railway-slate/60">No bookings yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b bg-railway-forest/5">
                    {["Booking ID", "Passenger", "Phone", "Travel date", "Passengers", "Total (BDT)", "Status", "Booked at"].map(
                      (t) => (
                        <th key={t} className="px-4 py-3 font-semibold text-railway-slate">
                          {t}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((b) => (
                    <tr key={String(b._id)} className="border-b">
                      <td className="px-4 py-3 font-mono text-xs">{String(b._id).slice(-6)}</td>
                      <td className="px-4 py-3">{b.passengerDetails?.[0]?.fullName ?? "-"}</td>
                      <td className="px-4 py-3">{b.contactPhone}</td>
                      <td className="px-4 py-3">{b.date}</td>
                      <td className="px-4 py-3">{b.passengers}</td>
                      <td className="px-4 py-3">{b.fare * b.passengers}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyle[b.status]}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-railway-slate/60">
                        {new Date(b.createdAt).toLocaleDateString("en-BD", { timeZone: "Asia/Dhaka" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}