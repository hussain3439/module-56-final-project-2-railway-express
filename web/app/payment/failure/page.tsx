import Link from "next/link"

export default function PaymentFailurePage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="bg-red-50 p-8 rounded-3xl border border-red-100 inline-block">
          <span className="text-red-500 text-6xl">❌</span>
        </div>
        <h1 className="text-3xl font-heading font-bold text-red-600">
          Payment Failed
        </h1>
        <p className="text-slate-600 text-lg">
          Your payment could not be completed. Your booking remains unpaid.
        </p>
        <div className="space-y-3">
          <Link
            href="/payment"
            className="w-full bg-railway-amber text-railway-forest py-3 rounded-xl font-semibold hover:bg-railway-amber/90 transition-colors"
          >
            Try Payment Again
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
