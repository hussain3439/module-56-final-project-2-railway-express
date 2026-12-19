import Link from "next/link"
import { SearchForm } from "@/components/shared/search-form/SearchForm"
import { getAllTrainsAction } from "@/lib/actions/train"
import { ArrowRight } from "lucide-react"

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

  const query = new URLSearchParams({
    origin: params.origin ?? "",
    destination: params.destination ?? "",
  }).toString()

  const trains = await getAllTrainsAction(query)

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
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {trains.map((train) => (
              <div
                key={train._id}
                className="group border-railway-forest/10 bg-railway-white hover:border-railway-amber/50 flex flex-col rounded-3xl border p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="border-railway-forest/15 mb-5 flex items-start justify-between gap-3 border-b border-dashed pb-5">
                  <div className="min-w-0">
                    <h3 className="text-railway-forest truncate font-heading text-xl font-bold">
                      {train.name}
                    </h3>
                    <span className="bg-railway-forest/5 text-railway-slate mt-2 inline-block rounded-full px-3 py-1 text-[11px] font-medium tracking-wider uppercase">
                      Train #{train.trainNumber}
                    </span>
                  </div>
                  <span className="bg-railway-amber/15 text-railway-forest shrink-0 rounded-2xl px-3 py-2 text-lg font-bold">
                    ৳{train.fare}
                  </span>
                </div>

                <div className="text-railway-slate bg-railway-forest/5 mb-5 space-y-3 rounded-2xl p-4 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-railway-slate/70 text-xs font-medium tracking-wider uppercase">
                      From
                    </span>
                    <span className="text-railway-forest font-semibold">
                      {train.origin}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-railway-slate/70 text-xs font-medium tracking-wider uppercase">
                      To
                    </span>
                    <span className="text-railway-forest font-semibold">
                      {train.destination}
                    </span>
                  </div>
                  <div className="border-railway-forest/10 flex items-center justify-between gap-2 border-t pt-3">
                    <span className="text-railway-slate/70 text-xs font-medium tracking-wider uppercase">
                      Departs
                    </span>
                    <span className="text-railway-forest text-lg font-bold tabular-nums">
                      {train.departureTime}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-railway-slate/70 text-xs font-medium tracking-wider uppercase">
                      Arrives
                    </span>
                    <span className="text-railway-forest text-lg font-bold tabular-nums">
                      {train.arrivalTime}
                    </span>
                  </div>
                  <div className="border-railway-forest/10 flex items-center justify-between gap-2 border-t pt-3">
                    <span className="text-railway-slate/70 text-xs font-medium tracking-wider uppercase">
                      Seats
                    </span>
                    <span className="bg-railway-white text-railway-forest rounded-full px-3 py-1 text-xs font-semibold">
                      {train.capacity}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/booking?id=${train._id}&${backQuery}`}
                  className="group bg-railway-forest shadow-railway-forest/20 hover:bg-railway-amber hover:text-railway-forest mt-auto flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold text-black shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg active:translate-y-0 active:scale-[0.98]"
                >
                  <span>Select this train</span>

                  <ArrowRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
