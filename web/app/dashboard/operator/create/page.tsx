"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { createTrainAction } from "@/lib/actions/train"
import { CreateTrainInput } from "@/app/Types/type"
import Link from "next/link"
import { redirect } from "next/navigation"

// স্টেশনের তালিকা (পরে database থেকে আনা যাবে)
const STATIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Rangpur",
  "Mymensingh",
  "Cox's Bazar",
]

// select-কে shadcn Input-এর মতো দেখানোর class
const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"

export default function CreateTrainPage() {
  // শুধু "সেভ হচ্ছে কিনা" জানার জন্য state
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    // await-এর পরে e.currentTarget হারিয়ে যায়, তাই আগেই form-টা রেখে দিলাম
    const form = e.currentTarget

    // form-এর সব value একটা object-এ (input-এর name ধরে)
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>

    if (data.origin === data.destination) {
      toast.error("Origin আর Destination একই হতে পারবে না")
      return
    }

    // শুধু যা user দিয়েছে তা পাঠাচ্ছি, creator আর capacity server বসাবে
    const train: CreateTrainInput = {
      name: data.name,
      trainNumber: data.trainNumber,
      origin: data.origin,
      destination: data.destination,
      departureTime: data.departureTime, // যেমন "22:30"
      arrivalTime: data.arrivalTime,
      arrivesNextDay: data.arrivesNextDay === "on", // checkbox টিক দিলে "on" আসে
      fare: Number(data.fare), // text থেকে সংখ্যা
    }

    setSaving(true)
    try {
      await createTrainAction(train)
      toast.success("Train তৈরি হয়েছে!")
      form.reset() // form খালি করে
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Train তৈরি করা যায়নি")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-heading text-2xl font-bold text-railway-forest">
          New Train
        </h1>
        <Link href="/dashboard/operator/trains" className="text-sm">
          <Button variant="outline" size="sm">
            ← Back to trains
          </Button>
        </Link>
        
      </div>
      <p className="text-railway-slate">
        Enter the route, schedule, and fare. All times are Bangladesh time
        (Asia/Dhaka). The train is saved with your account as its creator.
      </p>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-railway-forest">
            Train details
          </CardTitle>
          <CardDescription>
            Fill in the train information below.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          {/* fieldset disabled দিলে সেভ চলার সময় সব input একসাথে বন্ধ থাকে */}
          <fieldset disabled={saving}>
            <CardContent className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Train name</Label>
                <Input id="name" name="name" placeholder="Dhaka Express" required />
                <p className="text-xs text-muted-foreground">
                  For example, Dhaka Express.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="trainNumber">Train number</Label>
                <Input
                  id="trainNumber"
                  name="trainNumber"
                  placeholder="EX-101"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  For example, EX-101.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="origin">Origin</Label>
                <select
                  id="origin"
                  name="origin"
                  defaultValue="Dhaka"
                  className={selectClass}
                >
                  {STATIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="destination">Destination</Label>
                <select
                  id="destination"
                  name="destination"
                  defaultValue="Chattogram"
                  className={selectClass}
                >
                  {STATIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="departureTime">Departure time</Label>
                <Input
                  id="departureTime"
                  name="departureTime"
                  type="time"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="arrivalTime">Arrival time</Label>
                <Input
                  id="arrivalTime"
                  name="arrivalTime"
                  type="time"
                  required
                />
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input type="checkbox" name="arrivesNextDay" />
                  Arrives next day (রাতের ট্রেন)
                </label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fare">Fare (BDT)</Label>
                <Input
                  id="fare"
                  name="fare"
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="850"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Whole taka or decimals, for example 850 or 850.50.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="capacity">Capacity</Label>
                {/* name নেই, তাই form-এর সঙ্গে যাবে না */}
                <Input id="capacity" value="100 seats" disabled readOnly />
                <p className="text-xs text-muted-foreground">
                  Fixed at 100 by the system. It is not sent with the form.
                </p>
              </div>
            </CardContent>

            <CardFooter className="justify-between border-t pt-6">
              {/* type="reset" form খালি করে */}
              <Button type="reset" variant="ghost">
                Clear form
              </Button>
              <Button type="submit" variant="amber">
                {saving ? "Creating..." : "Create train"}
              </Button>
            </CardFooter>
          </fieldset>
        </form>
      </Card>
    </div>
  )
}
