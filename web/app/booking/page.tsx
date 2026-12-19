
import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getTrainByIdAction } from "@/lib/actions/train"
import { PassengerForm } from "@/components/shared/passenger-form/PassengerForm"
import type { Train } from "@/app/Types/type"

type BookingPageParams = {
  id?: string
  origin?: string
  destination?: string
  date?: string
  passengers?: string
}

export default async function BookingPage({searchParams}: {searchParams: Promise<BookingPageParams>}) {

  // 1. URL থেকে search information নেওয়া
  const params = await searchParams

  // 2. আগের search information দিয়ে back URL তৈরি
  const backQuery = new URLSearchParams({
    origin: params.origin ?? "",
    destination: params.destination ?? "",
    date: params.date ?? "",
    passengers: params.passengers ?? "1",
  }).toString()

  const backHref = `/search?${backQuery}`

  // 3. Passenger count নির্ধারণ
  const requestedCount = parseInt(params.passengers ?? "1", 10) || 1
  const passengerCount = Math.min(3, Math.max(1, requestedCount))

  // 4. User login করেছে কিনা check
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  // Login না থাকলে login page-এ পাঠানো
  if (!session) {
    const bookingQuery = new URLSearchParams({
      id: params.id ?? "",
      origin: params.origin ?? "",
      destination: params.destination ?? "",
      date: params.date ?? "",
      passengers: params.passengers ?? "1",
    }).toString()

    const callbackUrl = `/booking?${bookingQuery}`

    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`)
  }

  // 5. Logged-in user-এর information
  const firstPassenger = {
    fullName: session.user.name ?? null,
    email: session.user.email ?? null,
  }

  // 6. Train ID check
  if (!params.id) {
    return (
      <main className="mx-auto min-h-svh max-w-2xl px-4 py-10">
        <Link href={backHref} className="mb-6 inline-block">
          ← Back to search results
        </Link>

        <p className="rounded-2xl bg-red-50 p-8 text-center text-red-600">
          No train selected.
        </p>
      </main>
    )
  }

  // 7. Selected train-এর information আনা
  let train: Train | null = null

  try {
    train = await getTrainByIdAction(params.id)
  } catch {
    return (
      <main className="mx-auto min-h-svh max-w-2xl px-4 py-10">
        <Link href={backHref} className="mb-6 inline-block">
          ← Back to search results
        </Link>

        <p className="rounded-2xl bg-red-50 p-8 text-center text-red-600">
          Failed to load train details.
        </p>
      </main>
    )
  }

  // 8. Train পাওয়া গেছে কিনা check
  if (!train) {
    return (
      <main className="mx-auto min-h-svh max-w-2xl px-4 py-10">
        <Link href={backHref} className="mb-6 inline-block">
          ← Back to search results
        </Link>

        <p className="rounded-2xl bg-red-50 p-8 text-center text-red-600">
          Train not found.
        </p>
      </main>
    )
  }

  // 9. Booking page UI
  return (
    <main className="mx-auto min-h-svh w-full max-w-2xl px-4 py-10">

      {/* Back button */}
      <Link
        href={backHref}
        className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition hover:-translate-x-1"
      >
        ← Back to search results
      </Link>

      <div className="overflow-hidden rounded-3xl border border-railway-forest/10 bg-railway-white shadow-xl">

        {/* Train information */}
        <div className="bg-railway-forest p-6 text-railway-white sm:p-8">

          <p className="text-xs font-semibold uppercase tracking-widest text-railway-amber">
            Book your ticket
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            {train.name}
          </h1>

          <p className="mt-1 text-sm opacity-70">
            Train #{train.trainNumber}
          </p>

          {/* Departure and Arrival */}
          <div className="mt-8 flex items-center gap-4">

            <div>
              <p className="text-2xl font-bold">
                {train.departureTime}
              </p>
              <p className="mt-1 text-sm opacity-70">
                {train.origin}
              </p>
            </div>

            <div className="flex flex-1 items-center gap-2 text-railway-amber">
              <span className="h-px flex-1 bg-railway-amber/40" />
              🚆
              <span className="h-px flex-1 bg-railway-amber/40" />
            </div>

            <div className="text-right">
              <p className="text-2xl font-bold">
                {train.arrivalTime}
              </p>
              <p className="mt-1 text-sm opacity-70">
                {train.destination}
              </p>
            </div>

          </div>
        </div>

        {/* Booking information */}
        <div className="p-6 sm:p-8">

          <div className="grid gap-3 sm:grid-cols-3">

            {/* Date */}
            <div className="rounded-2xl bg-railway-forest/5 p-4">
              <p className="text-xs uppercase text-railway-slate/70">
                Date
              </p>
              <p className="mt-1 font-semibold text-railway-forest">
                {params?.date}
              </p>
            </div>

            {/* Passengers */}
            <div className="rounded-2xl bg-railway-forest/5 p-4">
              <p className="text-xs uppercase text-railway-slate/70">
                Passengers
              </p>
              <p className="mt-1 font-semibold text-railway-forest">
                {passengerCount}
              </p>
            </div>

            {/* Capacity */}
            <div className="rounded-2xl bg-railway-forest/5 p-4">
              <p className="text-xs uppercase text-railway-slate/70">
                Capacity
              </p>
              <p className="mt-1 font-semibold text-railway-forest">
                {train.capacity}
              </p>
            </div>

          </div>

          {/* Fare */}
          <div className="my-6 flex items-center justify-between border-t border-dashed border-railway-forest/15 pt-6">

            <span className="text-sm font-medium text-railway-slate">
              Fare
            </span>

            <span className="text-3xl font-bold text-railway-forest">
              ৳{train.fare}
            </span>

          </div>

          {/* Passenger form */}
          <PassengerForm
            passengerCount={passengerCount}
            firstPassenger={firstPassenger}
            train={train}
            date={params.date ?? ""}
          />

        </div>
      </div>
    </main>
  )
}
