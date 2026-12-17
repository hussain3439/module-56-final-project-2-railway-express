import Link from "next/link"
import { getTrainByIdAction } from "@/lib/actions/train"

type BookingPageParams = {
  id?: string
  origin?: string
  destination?: string
  date?: string
  passengers?: string
}

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<BookingPageParams>
}) {
  const params = await searchParams

  const backQuery = new URLSearchParams({
    origin: params.origin ?? "",
    destination: params.destination ?? "",
    date: params.date ?? "",
    passengers: params.passengers ?? "1",
  }).toString()

  if (!params.id) {
    return (
      <div className="flex min-h-svh flex-col">
        <div className="p-6">
          <Link
            href={`/search?${backQuery}`}
            className="text-railway-forest hover:underline mb-4 inline-block"
          >
            ← Back to search results
          </Link>
          <p className="text-red-600">No train selected.</p>
        </div>
      </div>
    )
  }

  let train
  try {
    train = await getTrainByIdAction(params.id)
  } catch {
    return (
      <div className="flex min-h-svh flex-col">
        <div className="p-6">
          <Link
            href={`/search?${backQuery}`}
            className="text-railway-forest hover:underline mb-4 inline-block"
          >
            ← Back to search results
          </Link>
          <p className="text-red-600">Failed to load train details.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-svh flex-col">
      <div className="p-6">
        <Link
          href={`/search?${backQuery}`}
          className="text-railway-forest hover:underline mb-4 inline-block"
        >
          ← Back to search results
        </Link>

        <div className="max-w-2xl mx-auto bg-railway-white rounded-2xl p-6 border border-railway-forest/10 shadow-sm">
          <h2 className="text-2xl font-bold text-railway-forest mb-4">
            Book Your Ticket
          </h2>

          <div className="flex items-center justify-between p-4 bg-railway-forest/5 rounded-xl mb-6">
            <div>
              <h3 className="font-bold text-lg">{train.name}</h3>
              <p className="text-railway-slate">Train #{train.trainNumber}</p>
            </div>
            <span className="text-xl font-bold text-railway-amber">
              ৳{train.fare}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 mb-6">
            <div className="p-4 bg-railway-white/20 rounded-xl border border-railway-forest/10">
              <p className="text-xs text-railway-slate/50 uppercase font-semibold">
                From
              </p>
              <p className="font-medium">{train.origin}</p>
            </div>
            <div className="p-4 bg-railway-white/20 rounded-xl border border-railway-forest/10">
              <p className="text-xs text-railway-slate/50 uppercase font-semibold">
                To
              </p>
              <p className="font-medium">{train.destination}</p>
            </div>
            <div className="p-4 bg-railway-white/20 rounded-xl border border-railway-forest/10">
              <p className="text-xs text-railway-slate/50 uppercase font-semibold">
                Departs
              </p>
              <p className="font-medium">{train.departureTime}</p>
            </div>
            <div className="p-4 bg-railway-white/20 rounded-xl border border-railway-forest/10">
              <p className="text-xs text-railway-slate/50 uppercase font-semibold">
                Arrives
              </p>
              <p className="font-medium">{train.arrivalTime}</p>
            </div>
            <div className="p-4 bg-railway-white/20 rounded-xl border border-railway-forest/10">
              <p className="text-xs text-railway-slate/50 uppercase font-semibold">
                Available Seats
              </p>
              <p className="font-medium">{train.capacity}</p>
            </div>
            <div className="p-4 bg-railway-white/20 rounded-xl border border-railway-forest/10">
              <p className="text-xs text-railway-slate/50 uppercase font-semibold">
                Date
              </p>
              <p className="font-medium">{params.date ?? "—"}</p>
            </div>
            <div className="p-4 bg-railway-white/20 rounded-xl border border-railway-forest/10">
              <p className="text-xs text-railway-slate/50 uppercase font-semibold">
                Passengers
              </p>
              <p className="font-medium">{params.passengers ?? "1"}</p>
            </div>
          </div>

          <button
            className="w-full bg-railway-forest text-railway-white font-bold py-3 rounded-xl hover:bg-railway-forest/90 transition-colors"
          >
            Proceed to Payment
          </button>
        </div>
      </div>
    </div>
  )
}
