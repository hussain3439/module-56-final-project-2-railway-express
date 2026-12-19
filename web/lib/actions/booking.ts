"use server"

import { Booking, BookingInput, Train } from "@/app/Types/type"
import { authFetch, protectMutation } from "@/lib/actions/core/auth-fetch"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"

// POST /api/v1/bookings — পাসsenজার নতুন বুকিং তৈরি করবে (status: unpaid)
export async function createBookingAction(bookingData: BookingInput): Promise<{ _id: string }> {
  const api = `${API_BASE}/api/v1/bookings`

  const res = await protectMutation(api, "POST", bookingData)

  if (!res.ok) {
    const error = await res.json()
    throw new Error(error.error || "Failed to create booking")
  }

  const json = await res.json()
  return json.data
}

// GET /api/v1/bookings/:id — তার একটি বুকিং দেখবে
export async function getBookingByIdAction(bookingId: string): Promise<Booking> {
  const api = `${API_BASE}/api/v1/bookings/${bookingId}`

  const res = await authFetch(api)

  if (!res.ok) {
    throw new Error("Failed to load booking")
  }

  const json = await res.json()
  return json.data
}

// GET /api/v1/bookings — তার নিজের সব বুকিং দেখবে
export async function getMyBookingsAction(): Promise<Booking[]> {
  const api = `${API_BASE}/api/v1/bookings`

  const res = await authFetch(api)

  if (!res.ok) {
    throw new Error("Failed to load bookings")
  }

  const json = await res.json()
  return json.data
}
export async function getTrainBookingsAction(trainId: string) {
  const api = `${API_BASE}/api/v1/bookings/train/${trainId}`

  const res = await authFetch(api)

  if (!res.ok) {
    throw new Error("Failed to load train bookings")
  }

  const json = await res.json()
  return json.data as { train: Train; bookings: Booking[] }
}

