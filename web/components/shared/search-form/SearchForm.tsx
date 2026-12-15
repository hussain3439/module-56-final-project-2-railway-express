"use client"

import { useState } from "react"
import Link from "next/link"
import { Search, ChevronDown, Calendar, User, Ticket } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const passengerOptions = [
  { label: "1 Adult + 0 Child", value: "1" },
  { label: "2 Adult + 0 Child", value: "2" },
  { label: "3 Adult + 0 Child", value: "3" },
]

const classOptions = [
  { label: "Any class", value: "any" },
  { label: "Chair seat", value: "chair" },
  { label: "AC Seat", value: "ac" },
  { label: "AC Berth", value: "ac-berth" },
  { label: "Snigdha", value: "snigdha" },
  { label: "First class", value: "first" },
]

export function SearchForm() {
  const [from, setFrom] = useState("Dhaka")
  const [to, setTo] = useState("Sylhet")
  const [date, setDate] = useState("")
  const [passengers, setPassengers] = useState("1")
  const [travelClass, setTravelClass] = useState("any")

  // ডিফল্ট আজকের তারিখ সেট করা
  if (!date) {
    const today = new Date()
    setDate(today.toISOString().split("T")[0])
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    // TODO: wire up train search when the results page is built
  }

  const formatDate = (iso: string) => {
    const d = new Date(iso + "T00:00:00")
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-railway-white p-6 rounded-3xl border border-railway-forest/10 shadow-2xl flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-3"
    >
      {/* From */}
      <div className="flex flex-col gap-1.5 w-full sm:w-auto">
        <div className="flex items-center gap-1 text-xs text-railway-slate/70 font-medium">
          <Search className="size-3.5" aria-hidden="true" />
          <span>From</span>
        </div>
        <div className="relative">
          <Input
            id="from"
            placeholder="Dhaka"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="pl-8 pr-10 text-sm font-medium text-railway-forest bg-transparent border-b border-railway-forest/20 focus:border-b-2 focus:border-railway-amber rounded-none pl-[32px] pr-[36px]"
          />
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-railway-amber">
            <span className="text-[10px] font-bold uppercase tracking-tighter">BD</span>
          </div>
          <Link
            href="/stations"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-railway-amber hover:text-railway-forest/80 underline underline-offset-2"
            aria-label="Change station"
          >
            Change
          </Link>
        </div>
        <p className="text-[10px] text-railway-slate/50 italic">Dhaka Cantonment</p>
      </div>

      {/* Swap icon */}
      <div className="hidden sm:flex items-center">
        <div className="w-8 h-8 rounded-full bg-railway-amber flex items-center justify-center text-railway-forest font-bold text-xs shadow-md">
          <ChevronDown className="size-4 rotate-90" />
        </div>
      </div>

      {/* To */}
      <div className="flex flex-col gap-1.5 w-full sm:w-auto">
        <div className="flex items-center gap-1 text-xs text-railway-slate/70 font-medium">
          <Ticket className="size-3.5" aria-hidden="true" />
          <span>To</span>
        </div>
        <div className="relative">
          <Input
            id="to"
            placeholder="Sylhet"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="pl-8 pr-10 text-sm font-medium text-railway-forest bg-transparent border-b border-railway-forest/20 focus:border-b-2 focus:border-railway-amber rounded-none pl-[32px] pr-[36px]"
          />
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-railway-amber">
            <span className="text-[10px] font-bold uppercase tracking-tighter">BD</span>
          </div>
          <Link
            href="/stations"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-railway-amber hover:text-railway-forest/80 underline underline-offset-2"
            aria-label="Change station"
          >
            Change
          </Link>
        </div>
        <p className="text-[10px] text-railway-slate/50 italic">Sylhet • 07:45 AM</p>
      </div>

      {/* Date */}
      <div className="flex flex-col gap-1.5 w-full sm:w-auto">
        <div className="flex items-center gap-1 text-xs text-railway-slate/70 font-medium">
          <Calendar className="size-3.5" aria-hidden="true" />
          <span>Date</span>
        </div>
        <Input
          id="date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="text-sm font-medium text-railway-forest bg-transparent border-b border-railway-forest/20 focus:border-b-2 focus:border-railway-amber rounded-none"
        />
        <p className="text-[10px] text-railway-slate/50 italic">
          {formatDate(date)} • Wednesday
        </p>
      </div>

      {/* Passenger */}
      <div className="flex flex-col gap-1.5 w-full sm:w-auto">
        <div className="flex items-center gap-1 text-xs text-railway-slate/70 font-medium">
          <User className="size-3.5" aria-hidden="true" />
          <span>Passenger</span>
        </div>
        <select
          value={passengers}
          onChange={(e) => setPassengers(e.target.value)}
          className="text-sm font-medium text-railway-forest bg-transparent border-b border-railway-forest/20 focus:border-b-2 focus:border-railway-amber rounded-none appearance-none pr-8"
        >
          {passengerOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
          <ChevronDown className="size-3.5 text-railway-slate/50" />
        </div>
        <p className="text-[10px] text-railway-slate/50 italic">1 Adult + 0 Child</p>
      </div>

      {/* Class */}
      <div className="flex flex-col gap-1.5 w-full sm:w-auto">
        <div className="flex items-center gap-1 text-xs text-railway-slate/70 font-medium">
          <Ticket className="size-3.5" aria-hidden="true" />
          <span>Class</span>
        </div>
        <select
          value={travelClass}
          onChange={(e) => setTravelClass(e.target.value)}
          className="text-sm font-medium text-railway-forest bg-transparent border-b border-railway-forest/20 focus:border-b-2 focus:border-railway-amber rounded-none appearance-none pr-8"
        >
          {classOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
          <ChevronDown className="size-3.5 text-railway-slate/50" />
        </div>
        <p className="text-[10px] text-railway-slate/50 italic">Chair seat / AC Berth</p>
      </div>

      {/* Search button */}
      <Button
        type="submit"
        variant="amber"
        className="w-full sm:w-auto h-12 text-lg font-bold flex items-center gap-2"
      >
        Search trains <span className="text-railway-forest">→</span>
      </Button>
    </form>
  )
}
