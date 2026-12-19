import Link from "next/link"

type StatusPageParams = {
  status: string
}

type StatusPageSearchParams = {
  bookingId?: string
}

const MESSAGES: Record<string, { title: string; detail: string }> = {
  success: {
    title: "Payment successful!",
    detail: "Your booking has been confirmed and marked as paid.",
  },
  failure: {
    title: "Payment failed",
    detail: "Your payment could not be completed. Please try again.",
  },
  cancel: {
    title: "Payment cancelled",
    detail: "You cancelled the payment. Your booking remains unpaid.",
  },
}

export default async function PaymentStatusPage({
  params,
  searchParams,
}: {
  params: Promise<StatusPageParams>
  searchParams: Promise<StatusPageSearchParams>
}) {
  const { status } = await params
  const { bookingId } = await searchParams

  const message = MESSAGES[status] ?? MESSAGES["failure"]

  return (
    <main className="mx-auto min-h-svh w-full max-w-2xl px-4 py-10">
      <Link
        href="/search"
        className="border-railway-forest/10 bg-railway-white text-railway-forest hover:border-railway-amber inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-sm mb-6 transition-all hover:-translate-x-1"
      >
        ← Back to search
      </Link>

      <div className="border-railway-forest/10 bg-railway-white overflow-hidden rounded-3xl border shadow-xl">
        <div className="p-6 sm:p-8 text-center">
          <h1 className="font-heading text-2xl font-bold sm:text-3xl text-railway-forest">
            {message.title}
          </h1>
          <p className="mt-2 text-railway-slate text-sm">
            {message.detail}
          </p>
          {bookingId && (
            <p className="mt-1 text-railway-slate/60 text-xs">
              Booking ID: {bookingId}
            </p>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <Link
            href="/dashboard/passenger"
            className="inline-flex items-center gap-2 rounded-xl border border-railway-forest px-4 py-2 text-sm font-medium text-railway-forest hover:bg-railway-forest hover:text-railway-white transition-all"
          >
            View my bookings
          </Link>
        </div>
      </div>
    </main>
  )
}
