"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Trash2, Save } from "lucide-react"

type CoachType = "AC" | "Non-AC" | "Shovon"

type Coach = {
  id: string
  coachId: string
  type: CoachType
  seats: string
}

type FormData = {
  trainNumber: string
  name: string
  coaches: Coach[]
}

const EMPTY_COACH: Coach = {
  id: "",
  coachId: "",
  type: "AC",
  seats: "",
}

export default function TrainManagementPage() {
  const [form, setForm] = useState<FormData>({
    trainNumber: "",
    name: "",
    coaches: [],
  })

  const [nextId, setNextId] = useState(1)

  function updateField(name: string, value: string) {
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function addCoach() {
    const newCoach: Coach = { ...EMPTY_COACH, id: String(nextId) }
    setForm((prev) => ({ ...prev, coaches: [...prev.coaches, newCoach] }))
    setNextId((prev) => prev + 1)
  }

  function removeCoach(id: string) {
    setForm((prev) => ({
      ...prev,
      coaches: prev.coaches.filter((c) => c.id !== id),
    }))
  }

  function updateCoach(
    coachId: string,
    field: "coachId" | "type" | "seats",
    value: string
  ) {
    setForm((prev) => ({
      ...prev,
      coaches: prev.coaches.map((c) =>
        c.id === coachId ? { ...c, [field]: value } : c
      ),
    }))
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    // TODO: Implement database call here later
    console.log("Train form data:", form)
    alert("Train form submitted! Check console for data. (Database not implemented yet)")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-railway-forest">
          Manage Trains
        </h1>
        <p className="text-railway-slate">
          Create and update trains with coach/seat layout.
        </p>
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-railway-forest font-heading text-lg font-bold">
            Add New Train
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Train Number */}
            <div className="space-y-2">
              <Label htmlFor="trainNumber">Train Number</Label>
              <Input
                id="trainNumber"
                placeholder="e.g. 701"
                value={form.trainNumber}
                onChange={(e) => updateField("trainNumber", e.target.value)}
                required
              />
            </div>

            {/* Train Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Train Name</Label>
              <Input
                id="name"
                placeholder="e.g. Turna Express"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                required
              />
            </div>

            {/* Coach Layout */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="coach-layout">Coach / Seat Layout</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addCoach}
                >
                  <Plus className="size-4 mr-2" /> Add Coach
                </Button>
              </div>

              {form.coaches.map((coach) => (
                <div
                  key={coach.id}
                  className="border border-railway-forest/10 rounded-xl p-4 space-y-4"
                >
                  <div className="flex items-end justify-between gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`coachId-${coach.id}`}>Coach ID</Label>
                      <Input
                        id={`coachId-${coach.id}`}
                        placeholder="e.g. C1"
                        value={coach.coachId}
                        onChange={(e) =>
                          updateCoach(coach.id, "coachId", e.target.value)
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`type-${coach.id}`}>Coach Type</Label>
                      <select
                        id={`type-${coach.id}`}
                        value={coach.type}
                        onChange={(e) =>
                          updateCoach(coach.id, "type", e.target.value as CoachType)
                        }
                        required
                        className="w-full h-8 rounded-lg border border-railway-forest/20 bg-transparent px-2.5 py-1 text-sm text-railway-forest focus:border-railway-amber outline-none"
                      >
                        <option value="AC">AC</option>
                        <option value="Non-AC">Non-AC</option>
                        <option value="Shovon">Shovon</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`seats-${coach.id}`}>Total Seats</Label>
                      <Input
                        id={`seats-${coach.id}`}
                        type="number"
                        placeholder="e.g. 40"
                        value={coach.seats}
                        onChange={(e) =>
                          updateCoach(coach.id, "seats", e.target.value)
                        }
                        required
                      />
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => removeCoach(coach.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}

              {form.coaches.length === 0 && (
                <p className="text-sm text-railway-slate/60 italic">
                  Add at least one coach to define the seat layout.
                </p>
              )}
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="amber"
              className="w-full flex items-center justify-center gap-2"
              disabled={!form.trainNumber || !form.name || form.coaches.length === 0}
            >
              <Save className="size-4 mr-2" /> Create Train
            </Button>
          </form>
        </CardContent>
        <CardFooter className="border-t border-railway-forest/10 bg-railway-forest/5 p-4">
          <p className="text-xs text-railway-slate/60 flex items-center gap-2">
            <span className="text-xs font-bold text-railway-amber">NOTE:</span>
            Database submission not implemented yet. Data will log to console only.
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
