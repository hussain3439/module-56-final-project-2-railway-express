import Link from "next/link"

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="bg-railway-forest/10 p-8 rounded-3xl border border-railway-forest/20 inline-block">
          <span className="text-railway-forest text-6xl">✅</span>
        </div>
        <h1 className="text-3xl font-heading font-bold text-railway-forest">
          Payment Successful
        </h1>
        <p className="text-railway-slate text-lg">
          Your payment has been completed successfully. Your booking is now confirmed.
        </p>
        <div className="space-y-3">
          <Link
            href="/dashboard/passenger"
            className="w-full bg-railway-forest text-railway-white py-3 rounded-xl font-semibold hover:bg-railway-forest/90 transition-colors"
          >
            View My Bookings
          </Link>
          <Link
            href="/search"
            className="w-full border border-railway-forest/20 text-railway-forest py-3 rounded-xl font-semibold hover:bg-railway-forest/5 transition-colors"
          >
            Search Another Train
          </Link>
        </div>
      </div>
    </div>
  )
}
