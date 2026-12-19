import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getTrainByIdAction } from "@/lib/actions/train"
import { createBookingAction } from "@/lib/actions/booking"
import { PassengerForm } from "@/components/shared/passenger-form/PassengerForm"
import { Train } from "@/app/Types/type"

type BookingPageParams = {
  id?: string
  origin?: string
  destination?: string
  date?: string
  passengers?: string
}

type FirstPassenger = {
  fullName?: string | null
  email?: string | null
}

function BackLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="border-railway-forest/10 bg-railway-white text-railway-forest hover:border-railway-amber mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-sm transition-all hover:-translate-x-1"
    >
      ← Back to search results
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

export default async function BookingPage({searchParams,}: {searchParams: Promise<BookingPageParams>}) {
  const params = await searchParams

  const backQuery = new URLSearchParams({
    origin: params.origin ?? "",
    destination: params.destination ?? "",
    date: params.date ?? "",
    passengers: params.passengers ?? "1",
  }).toString()
  const backHref = `/search?${backQuery}`

  const passengerCount = Math.min(3, Math.max(1, parseInt(params.passengers ?? "1", 10)))

  // --- Auth check: redirect to login if not logged in ---
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) {
    const callbackUrl = encodeURIComponent(
      `/booking?id=${params.id}&origin=${encodeURIComponent(params.origin ?? "")}&destination=${encodeURIComponent(params.destination ?? "")}&date=${encodeURIComponent(params.date ?? "")}&passengers=${encodeURIComponent(params.passengers ?? "1")}`
    )
    redirect(`/login?callbackUrl=${callbackUrl}`)
  }

  const firstPassenger: FirstPassenger = {
    fullName: session.user.name ?? null,
    email: session.user.email ?? null,
  }

  if (!params.id) {
    return <ErrorView href={backHref} message="No train selected." />
  }

  let train
  try {
    train = await getTrainByIdAction(params.id)
  } catch {
    return <ErrorView href={backHref} message="Failed to load train details." />
  }

  if (!train) {
    return <ErrorView href={backHref} message="Train not found." />
  }

  return (
    <main className="mx-auto min-h-svh w-full max-w-2xl px-4 py-10">
      <BackLink href={backHref} />

      <div className="border-railway-forest/10 bg-railway-white overflow-hidden rounded-3xl border shadow-xl">
        <div className="bg-railway-forest text-railway-white p-6 sm:p-8">
          <p className="text-railway-amber text-xs font-semibold tracking-widest uppercase">
            Book your ticket
          </p>
          <h1 className="font-heading mt-2 text-2xl font-bold sm:text-3xl">{train.name}</h1>
          <p className="mt-1 text-sm opacity-70">Train #{train.trainNumber}</p>

          <div className="mt-8 flex items-center gap-4">
            <div>
              <p className="text-2xl font-bold tabular-nums sm:text-3xl">{train.departureTime}</p>
              <p className="mt-1 text-sm opacity-70">{train.origin}</p>
            </div>
            <div className="text-railway-amber flex flex-1 items-center gap-2">
              <span className="bg-railway-amber/40 h-px flex-1" />
              <span aria-hidden="true">🚆</span>
              <span className="bg-railway-amber/40 h-px flex-1" />
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold tabular-nums sm:text-3xl">{train.arrivalTime}</p>
              <p className="mt-1 text-sm opacity-70">{train.destination}</p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid gap-3 sm:grid-cols-3">
            <InfoItem label="Date" value={params.date || "—"} />
            <InfoItem label="Passengers" value={params.passengers ?? "1"} />
            <InfoItem label="Capacity" value={train.capacity} />
          </div>

          <div className="border-railway-forest/15 my-6 flex items-center justify-between border-t border-dashed pt-6">
            <span className="text-railway-slate text-sm font-medium">Fare</span>
            <span className="text-railway-forest text-3xl font-bold">৳{train.fare}</span>
          </div>

          <PassengerForm
            passengerCount={passengerCount}
            firstPassenger={firstPassenger}
            train={train as Train}
            date={params.date ?? ""}
          />
        </div>
      </div>
    </main>
  )
}
