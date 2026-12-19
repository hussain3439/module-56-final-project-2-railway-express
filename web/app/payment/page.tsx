import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getBookingByIdAction } from "@/lib/actions/booking"
import { PayNowButton } from "@/components/shared/payment-button/PayNowButton"

type PaymentPageParams = {
  bookingId?: string
}

function BackLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="border-railway-forest/10 bg-railway-white text-railway-forest hover:border-railway-amber mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition-all hover:-translate-x-1"
    >
      ← Back
    </Link>
  )
}

function ErrorView({ href, message }: { href: string; message: string }) {
  return (
    <main className="mx-auto min-h-svh w-full max-w-2xl px-4 py-10">
      <BackLink href={href} />
      <p className="rounded-3xl border border-red-200 bg-red-50 p-10 text-center font-medium text-red-600">
        {message}
      </p>
    </main>
  )
}

function InfoItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-railway-forest/5 rounded-2xl p-4">
      <p className="text-railway-slate/70 text-[11px] font-medium tracking-wider uppercase">
        {label}
      </p>
      <p className="text-railway-forest mt-1 font-semibold">{value}</p>
    </div>
  )
}

export default async function PaymentPage({searchParams}: {searchParams: Promise<PaymentPageParams>}) {
  const params = await searchParams

  const backHref = `/search`

  // --- Auth check: redirect to login if not logged in ---
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    redirect("/login")
  }

  if (!params.bookingId) {
    return <ErrorView href={backHref} message="No booking selected." />
  }

  let booking
  try {
    booking = await getBookingByIdAction(params.bookingId)
  } catch {
    return <ErrorView href={backHref} message="Failed to load booking details." />
  }

  if (!booking) {
    return <ErrorView href={backHref} message="Booking not found." />
  }

  // Calculate total
  const total = booking.fare * booking.passengers

  return (
    <main className="mx-auto min-h-svh w-full max-w-2xl px-4 py-10">
      <BackLink href={backHref} />

      <div className="border-railway-forest/10 bg-railway-white overflow-hidden rounded-3xl border shadow-xl">
        <div className="bg-railway-forest text-railway-white p-6 sm:p-8">
          <p className="text-railway-amber text-xs font-semibold tracking-widest uppercase">
            Payment
          </p>
          <h1 className="font-heading mt-2 text-2xl font-bold sm:text-3xl">
            Review & Pay
          </h1>
          <p className="mt-1 text-sm opacity-70">
            Review your booking details before payment.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {/* Booking summary card */}
          <div className="bg-railway-white rounded-2xl p-6 border border-railway-forest/10 shadow-sm mb-6">
            <h2 className="text-xl font-bold text-railway-forest mb-6">
              Booking Summary
            </h2>

            <div className="grid gap-3 sm:grid-cols-3 mb-6">
              <InfoItem label="Booking ID" value={booking._id} />
              <InfoItem label="Status" value={booking.status} />
              <InfoItem label="Passengers" value={booking.passengers} />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-railway-forest/5 rounded-xl border border-railway-forest/10">
                <div>
                  <h3 className="font-bold text-lg">{booking.trainName}</h3>
                  <p className="text-railway-slate text-sm">Train #{booking.trainNumber}</p>
                </div>
                <span className="text-xl font-bold text-railway-amber">
                  ৳{booking.fare}
                </span>
              </div>

              <div className="flex items-center justify-between p-4 bg-railway-forest/5 rounded-xl border border-railway-forest/10">
                <div className="flex flex-col">
                  <p className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
                    Route
                  </p>
                  <p className="font-medium">{booking.origin} → {booking.destination}</p>
                </div>
                <div className="flex flex-col text-right">
                  <p className="text-railway-forest font-medium">{booking.departureTime}</p>
                  <p className="text-railway-slate text-xs">{booking.arrivalTime}</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-railway-forest/5 rounded-xl border border-railway-forest/10">
                <div>
                  <p className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
                    Date
                  </p>
                  <p className="font-medium">{booking.date}</p>
                </div>
                <div className="flex flex-col text-right">
                  <p className="text-railway-forest font-medium">{booking.seatPreference}</p>
                  <p className="text-railway-slate text-xs">Seat preference</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-railway-forest/5 rounded-xl border border-railway-forest/10">
                <div className="flex flex-col">
                  <p className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
                    Contact Phone
                  </p>
                  <p className="font-medium">{booking.contactPhone}</p>
                </div>
                <div className="flex flex-col text-right">
                  <p className="text-railway-forest font-medium">
                    {booking.contactEmail}
                  </p>
                </div>
              </div>

              {/* Passenger list */}
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-railway-forest mb-3 uppercase tracking-wider">
                  Passengers ({booking.passengerDetails.length})
                </h3>
                <div className="space-y-3">
                  {booking.passengerDetails.map((p, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-railway-white/20 rounded-xl border border-railway-forest/10"
                    >
                      <div>
                        <p className="font-medium text-railway-forest">
                          {p.fullName}
                        </p>
                        <p className="text-xs text-railway-slate/60">
                          Age {p.age} • {p.gender}
                        </p>
                        {p.idNumber && (
                          <p className="text-xs text-railway-slate/50">
                            {p.idType?.toUpperCase()}: {p.idNumber}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Payment total */}
          <div className="bg-railway-forest rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-railway-white/90 font-semibold">Total Amount</span>
              <span className="text-2xl font-bold text-railway-amber">
                ৳{total}
              </span>
            </div>

            <div className="bg-railway-white/10 rounded-xl p-4 border border-railway-white/20 mb-6">
              <p className="text-railway-white/70 text-sm">
                Payment will be processed through SSLCommerz sandbox.
                No card details are stored on our server.
              </p>
            </div>

            <PayNowButton bookingId={String(booking._id)} amount={total} />
          </div>
        </div>
      </div>
    </main>
  )
}
