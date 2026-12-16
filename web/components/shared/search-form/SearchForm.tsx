"use client"

import { useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { Button } from "@/components/ui/button"

const inputStyle =
  "h-11 w-full rounded-xl border border-railway-forest/15 px-3 text-sm text-railway-forest outline-none focus:border-railway-amber focus:ring-2 focus:ring-railway-amber/20"
const labelStyle =
  "flex flex-col gap-1.5 text-xs font-medium text-railway-slate"

export function SearchForm() {
  const router = useRouter()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    // form এর সব input কে একটা object বানাচ্ছি

    const data = Object.fromEntries(new FormData(e.currentTarget))
    const params = new URLSearchParams(data as Record<string, string>)

    router.push(`/search?${params}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-railway-forest/10 bg-railway-white grid gap-4 rounded-3xl border p-5 shadow-xl sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
    >
      <label className={labelStyle}>
        From
        <input
          name="origin"
          placeholder="Khulna"
          required
          className={inputStyle}
        />
      </label>

      <label className={labelStyle}>
        To
        <input
          name="destination"
          placeholder="Dhaka"
          required
          className={inputStyle}
        />
      </label>

      <label className={labelStyle}>
        Date
        <input name="date" type="date" required className={inputStyle} />
      </label>

      <label className={labelStyle}>
        Passengers
        <select name="passengers" className={inputStyle}>
          <option value="1">1 Passenger</option>
          <option value="2">2 Passengers</option>
          <option value="3">3 Passengers</option>
        </select>
      </label>

      <Button
        type="submit"
        variant="amber"
        className="h-11 rounded-xl font-semibold"
      >
        <Search /> Search trains
      </Button>
    </form>
  )
}
