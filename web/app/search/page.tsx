import Link from "next/link"
import { SearchForm } from "@/components/shared/search-form/SearchForm"
import { getAllTrainsAction } from "@/lib/actions/train"

type SearchPageParams = {
  origin?: string
  destination?: string
  date?: string
  passengers?: string
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchPageParams>
}) {
  const params = await searchParams
  const trains = await getAllTrainsAction({
    origin: params.origin,
    destination: params.destination,
  })

  const backQuery = new URLSearchParams({
    origin: params.origin ?? "",
    destination: params.destination ?? "",
    date: params.date ?? "",
    passengers: params.passengers ?? "1",
  }).toString()

  return (
    <div className="flex min-h-svh flex-col">
      <div className="p-6">
        <p className="text-lg font-medium">Total trains: {trains.length}</p>
        <div className="flex-1 p-6">
          <SearchForm
            key={JSON.stringify(params)}
            initialValues={{
              origin: params.origin ?? "",
              destination: params.destination ?? "",
              date: params.date ?? "",
              passengers: params.passengers ?? "1",
            }}
          />
        </div>
        {trains.length === 0 ? (
          <p className="text-railway-slate mt-2">
            No trains found matching your search.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trains.map((train) => (
              <div
                key={train._id}
                className="border-railway-forest/10 bg-railway-white rounded-2xl border p-5 shadow-sm"
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-railway-forest font-heading text-lg font-bold">
                      {train.name}
                    </h3>
                    <span className="text-railway-slate/60 text-xs font-medium tracking-wider uppercase">
                      Train #{train.trainNumber}
                    </span>
                  </div>
                  <span className="text-railway-amber text-lg font-bold">
                    ৳{train.fare}
                  </span>
                </div>

                <div className="text-railway-slate mb-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-railway-forest font-medium">
                      From
                    </span>
                    <span>{train.origin}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-railway-forest font-medium">To</span>
                    <span>{train.destination}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-railway-forest font-medium">
                      Departs
                    </span>
                    <span>{train.departureTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-railway-forest font-medium">
                      Arrives
                    </span>
                    <span>{train.arrivalTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-railway-forest font-medium">
                      Seats
                    </span>
                    <span>{train.capacity}</span>
                  </div>
                </div>

                <Link href={`/booking?id=${train._id}&${backQuery}`}>
                  <button className="bg-railway-forest text-railway-white hover:bg-railway-forest/90 w-full rounded-xl py-2.5 font-bold transition-colors">
                    Select this train
                  </button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
