"use client"

import { initiatePaymentAction } from "@/lib/actions/payment"

export function PayNowButton({
  bookingId,
  amount,
}: {
  bookingId: string
  amount: number
}) {
  const handlePayNow = async () => {
    try {
      const formData = new FormData()
      formData.append("bookingId", bookingId)
      formData.append("amount", String(amount))

      await initiatePaymentAction(formData)
      // redirect() inside the server action handles navigation to SSLCommerz
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to initiate payment")
    }
  }

  return (
    <button
      onClick={handlePayNow}
      className="w-full bg-railway-amber text-railway-forest rounded-xl py-4 font-bold shadow-md transition-all hover:bg-railway-amber/90 hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
    >
      Pay Now
    </button>
  )
}
