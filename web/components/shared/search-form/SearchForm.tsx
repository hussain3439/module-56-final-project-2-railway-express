"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function SearchForm() {
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [date, setDate] = useState("")

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    // TODO: wire up train search when the results page is built
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-railway-white p-6 rounded-2xl border border-border shadow-lg flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-3"
    >
      <div className="flex flex-col gap-2 flex-1 min-w-0">
        <Label htmlFor="from">From station</Label>
        <Input
          id="from"
          placeholder="e.g. Dhaka"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2 flex-1 min-w-0">
        <Label htmlFor="to">To station</Label>
        <Input
          id="to"
          placeholder="e.g. Chittagong"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2 flex-1 min-w-0">
        <Label htmlFor="date">Travel date</Label>
        <Input
          id="date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      <Button variant="amber" type="submit" className="w-full sm:w-auto text-lg font-semibold">
        Search trains
      </Button>
    </form>
  )
}
