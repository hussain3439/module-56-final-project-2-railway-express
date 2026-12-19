"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { createBookingAction } from "@/lib/actions/booking"
import {
  BookingInput,
  PassengerDetail,
  Train,
} from "@/app/Types/type"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type FirstPassenger = {
  fullName?: string | null
  email?: string | null
}

// PassengerForm: Client component that collects passenger details and saves the booking
export function PassengerForm({
  passengerCount, // Number of passengers (1 to 3)
  firstPassenger, // Logged-in user's name and email (pre-filled for passenger 1)
  train,          // Selected train details
  date,           // Travel date
}: {
  passengerCount: number
  firstPassenger?: FirstPassenger
  train: Train
  date: string
}) {
  const router = useRouter()

  // submitting: true while the booking request is in flight (disables button)
  const [submitting, setSubmitting] = useState(false)

  // handleSubmit: runs when the user clicks "Continue to Payment"
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault() // Prevent full page reload
    setSubmitting(true) // Show loading state on button

    try {
      // Collect all form field values as key-value pairs
      const formData = new FormData(e.currentTarget as HTMLFormElement)
      const entries = Object.fromEntries(formData) as Record<string, string>

      // Build an array of passenger detail objects (one per passenger)
      const passengerDetails: PassengerDetail[] = []

      for (let i = 0; i < passengerCount; i++) {
        passengerDetails.push({
          fullName: entries[`passenger-${i}-fullName`] ?? "",
          age: entries[`passenger-${i}-age`] ?? "",
          gender: (entries[`passenger-${i}-gender`] ?? "male") as
            | "male"
            | "female"
            | "other",
          idType: (entries[`passenger-${i}-idType`] ||
            undefined) as "nid" | "passport" | "birth-certificate" | undefined,
          idNumber: entries[`passenger-${i}-idNumber`] || undefined,
        })
      }

      // Assemble the complete booking payload matching the BookingInput type
      const bookingData: BookingInput = {
        trainId: train._id,
        trainNumber: train.trainNumber,
        trainName: train.name,
        origin: train.origin,
        destination: train.destination,
        departureTime: train.departureTime,
        arrivalTime: train.arrivalTime,
        fare: train.fare,
        date,
        passengers: passengerCount,
        seatPreference: (entries.seatPreference ?? "any") as
          | "window"
          | "aisle"
          | "any",
        specialRequirements: entries.specialRequirements ?? "",
        contactPhone: entries.contactPhone ?? "",
        contactEmail: entries.contactEmail ?? "",
        passengerDetails,
      }

      // Send the booking to the server and get back the booking ID
      const result = await createBookingAction(bookingData)
      // Redirect to the payment page with the booking ID
      router.push(`/payment?bookingId=${result._id}`)
    } catch (err) {
      // Show error alert if anything goes wrong
      alert(err instanceof Error ? err.message : "Failed to create booking")
    } finally {
      setSubmitting(false) // Re-enable the button
    }
  }

  // Show the booking form (when bookingId is null)
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Card 1: Passenger Information */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-railway-forest font-heading text-xl font-bold tracking-tight">
            Passenger Information
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {/* Contact fields (phone + email) - shared by all passengers */}
          <div className="grid gap-4 sm:grid-cols-2 mb-6 p-6">
            <div className="space-y-2">
              <Label htmlFor="contactPhone">Contact Phone</Label>
              <Input
                id="contactPhone"
                name="contactPhone"
                type="tel"
                placeholder="+880 1XXX XXXXXX"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Contact Email</Label>
              <Input
                id="contactEmail"
                name="contactEmail"
                type="email"
                defaultValue={firstPassenger?.email ?? ""}
                placeholder="name@example.com"
                required
              />
            </div>
          </div>

          {/* Repeated passenger blocks (one per passenger count) */}
          {Array.from({ length: passengerCount }).map((_, index) => (
            <Card key={index} className="w-full mb-4">
              {passengerCount > 1 && (
                <CardHeader>
                  <CardTitle className="text-sm font-semibold text-railway-slate/60 uppercase tracking-wider">
                    Passenger {index + 1}
                  </CardTitle>
                </CardHeader>
              )}
              <CardContent className="p-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor={`passenger-${index}-fullName`}>
                      Full Name
                    </Label>
                    <Input
                      id={`passenger-${index}-fullName`}
                      name={`passenger-${index}-fullName`}
                      type="text"
                      defaultValue={
                        index === 0 ? firstPassenger?.fullName ?? "" : ""
                      }
                      placeholder="Enter full name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`passenger-${index}-age`}>Age</Label>
                    <Input
                      id={`passenger-${index}-age`}
                      name={`passenger-${index}-age`}
                      type="number"
                      placeholder="Age"
                      min="1"
                      max="120"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`passenger-${index}-gender`}>
                      Gender
                    </Label>
                    <Input
                      id={`passenger-${index}-gender`}
                      name={`passenger-${index}-gender`}
                      type="text"
                      list={`gender-options-${index}`}
                      required
                    />
                    <datalist id={`gender-options-${index}`}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </datalist>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`passenger-${index}-idType`}>
                      ID Type
                    </Label>
                    <Input
                      id={`passenger-${index}-idType`}
                      name={`passenger-${index}-idType`}
                      type="text"
                      list={`idtype-options-${index}`}
                    />
                    <datalist id={`idtype-options-${index}`}>
                      <option value="nid">National ID (NID)</option>
                      <option value="passport">Passport</option>
                      <option value="birth-certificate">Birth Certificate</option>
                    </datalist>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`passenger-${index}-idNumber`}>
                      ID Number
                    </Label>
                    <Input
                      id={`passenger-${index}-idNumber`}
                      name={`passenger-${index}-idNumber`}
                      type="text"
                      placeholder="ID number"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </CardContent>
      </Card>

      {/* Card 2: Journey Preferences */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-railway-forest font-heading text-xl font-bold tracking-tight">
            Journey Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="p-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Seat Preference</Label>
                <div className="flex gap-3 sm:flex-wrap">
                  <label className="flex items-center gap-2 cursor-pointer rounded-lg border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest transition-all hover:border-railway-amber">
                    <input
                      type="radio"
                      name="seatPreference"
                      value="window"
                      className="rounded text-railway-forest focus:ring-railway-amber"
                    />
                    Window
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer rounded-lg border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest transition-all hover:border-railway-amber">
                    <input
                      type="radio"
                      name="seatPreference"
                      value="aisle"
                      className="rounded text-railway-forest focus:ring-railway-amber"
                    />
                    Aisle
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer rounded-lg border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest transition-all hover:border-railway-amber">
                    <input
                      type="radio"
                      name="seatPreference"
                      value="any"
                      className="rounded text-railway-forest focus:ring-railway-amber"
                    />
                    Any
                  </label>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Special Requirements</Label>
                <Input
                  name="specialRequirements"
                  type="text"
                  placeholder="Any special assistance or meal requirements..."
                />
              </div>

              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  className="rounded text-railway-forest focus:ring-railway-amber mt-0.5"
                  required
                />
                <Label className="text-sm text-railway-slate/70 leading-relaxed">
                  I agree to the terms and conditions and confirm that the passenger information provided is accurate.
                </Label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submit button */}
      <Button
        type="submit"
        variant="amber"
        className="w-full"
        disabled={submitting}
      >
        {submitting ? "Creating booking…" : "Continue to Payment"}
      </Button>
    </form>
  )
}
