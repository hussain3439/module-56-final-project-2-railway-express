import { ArrowRight, TrainFront, Users } from "lucide-react"
import type { Train } from "@/app/Types/type"

export function TrainList({ trains }: { trains: Train[] }) {
  if (trains.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed p-12 text-center text-railway-slate">
        <TrainFront className="mx-auto mb-3 size-10 opacity-40" />
        No trains found matching your search.
      </div>
    )
  }

  return (
    <fieldset className="grid gap-4 lg:grid-cols-2">
      <legend className="sr-only">Select a train</legend>

      {trains.map((train) => (
        <label
          key={String(train._id)}
          className="cursor-pointer rounded-3xl border border-railway-forest/10 bg-railway-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg has-[:checked]:border-railway-amber has-[:checked]:ring-2 has-[:checked]:ring-railway-amber/30"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-railway-forest/5 p-3 text-railway-forest">
              <TrainFront className="size-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-railway-forest">{train.name}</h3>
              <p className="text-xs text-railway-slate">Train #{train.trainNumber}</p>
            </div>
            <input
              type="radio"
              name="trainId"
              value={String(train._id)}
              className="size-5 cursor-pointer accent-railway-amber"
            />
          </div>

          <div className="my-5 flex items-center gap-3 rounded-2xl bg-railway-forest/5 p-4">
            <div>
              <p className="text-2xl font-bold text-railway-forest">{train.departureTime}</p>
              <p className="text-xs text-railway-slate">{train.origin}</p>
            </div>

            <div className="flex flex-1 items-center gap-2 text-railway-amber">
              <span className="h-px flex-1 bg-railway-amber/40" />
              <ArrowRight className="size-5" />
              <span className="h-px flex-1 bg-railway-amber/40" />
            </div>

            <div className="text-right">
              <p className="text-2xl font-bold text-railway-forest">{train.arrivalTime}</p>
              <p className="text-xs text-railway-slate">
                {train.destination}
                {train.arrivesNextDay && " (next day)"}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm text-railway-slate">
              <Users className="size-4" />
              Capacity: {train.capacity}
            </span>
            <span className="text-2xl font-bold text-railway-forest">৳{train.fare}</span>
          </div>
        </label>
      ))}
    </fieldset>
  )
}