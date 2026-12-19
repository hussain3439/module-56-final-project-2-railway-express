"use server"

import { redirect } from "next/navigation"
import { protectMutation } from "@/lib/actions/core/auth-fetch"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"

// Calls POST /api/v1/payments/init on the Express backend.
// On success (json.success === true) with a valid url, redirects the browser to the SSLCommerz gateway.
export async function initiatePaymentAction(formData: FormData) {
  const bookingId = formData.get("bookingId") as string
  const amount = Number(formData.get("amount"))

  const api = `${API_BASE}/api/v1/payments/init`

  const res = await protectMutation(api, "POST", { bookingId, amount })

  const json = await res.json()

  if (!res.ok || json.success !== true) {
    throw new Error(json.error || json.message || "Failed to initiate payment")
  }

  const paymentUrl = json.url

  if (!paymentUrl) {
    throw new Error("Payment URL not received from server")
  }

  redirect(paymentUrl)
}
