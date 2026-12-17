"use client"

type FirstPassenger = {
  fullName?: string | null
  email?: string | null
}

export function PassengerForm({
  passengerCount,
  firstPassenger,
}: {
  passengerCount: number
  firstPassenger?: FirstPassenger
}) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget as HTMLFormElement)
    const data = Object.fromEntries(formData)
    console.log("Booking form submitted:", data)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-railway-forest/5 rounded-3xl p-6 sm:p-8 border border-railway-forest/10">
        <h2 className="text-xl font-bold text-railway-forest mb-6">
          Passenger Information
        </h2>

        {/* Contact information (once for all passengers) */}
        <div className="grid gap-4 sm:grid-cols-2 mb-6">
          <div className="space-y-2">
            <label className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
              Contact Phone
            </label>
            <input
              type="tel"
              name="contactPhone"
              placeholder="+880 1XXX XXXXXX"
              className="w-full rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest outline-none focus:border-railway-amber focus:ring-2 focus:ring-railway-amber/20"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
              Contact Email
            </label>
            <input
              type="email"
              name="contactEmail"
              defaultValue={firstPassenger?.email ?? ""}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest outline-none focus:border-railway-amber focus:ring-2 focus:ring-railway-amber/20"
              required
            />
          </div>
        </div>

        {Array.from({ length: passengerCount }).map((_, index) => (
          <div
            key={index}
            className="bg-railway-white rounded-2xl p-5 border border-railway-forest/10 shadow-sm"
          >
            {passengerCount > 1 && (
              <h3 className="text-sm font-semibold text-railway-slate/60 mb-4 uppercase tracking-wider">
                Passenger {index + 1}
              </h3>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
                  Full Name
                </label>
                <input
                  type="text"
                  name={`passenger-${index}-fullName`}
                  defaultValue={index === 0 ? firstPassenger?.fullName ?? "" : ""}
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest outline-none focus:border-railway-amber focus:ring-2 focus:ring-railway-amber/20"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
                  Age
                </label>
                <input
                  type="number"
                  name={`passenger-${index}-age`}
                  placeholder="Age"
                  min="1"
                  max="120"
                  className="w-full rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest outline-none focus:border-railway-amber focus:ring-2 focus:ring-railway-amber/20"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
                  Gender
                </label>
                <select
                  name={`passenger-${index}-gender`}
                  className="w-full rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest outline-none focus:border-railway-amber focus:ring-2 focus:ring-railway-amber/20"
                  required
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
                  ID Type
                </label>
                <select
                  name={`passenger-${index}-idType`}
                  className="w-full rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest outline-none focus:border-railway-amber focus:ring-2 focus:ring-railway-amber/20"
                >
                  <option value="nid">National ID (NID)</option>
                  <option value="passport">Passport</option>
                  <option value="birth-certificate">Birth Certificate</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
                  ID Number
                </label>
                <input
                  type="text"
                  name={`passenger-${index}-idNumber`}
                  placeholder="ID number"
                  className="w-full rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest outline-none focus:border-railway-amber focus:ring-2 focus:ring-railway-amber/20"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-railway-forest/5 rounded-3xl p-6 sm:p-8 border border-railway-forest/10">
        <h2 className="text-xl font-bold text-railway-forest mb-6">
          Journey Preferences
        </h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
              Seat Preference
            </label>
            <div className="flex gap-3 sm:flex-wrap">
              <label className="flex items-center gap-2 cursor-pointer rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest transition-all hover:border-railway-amber">
                <input
                  type="radio"
                  name="seatPreference"
                  value="window"
                  className="rounded text-railway-forest focus:ring-railway-amber"
                />
                Window
              </label>
              <label className="flex items-center gap-2 cursor-pointer rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest transition-all hover:border-railway-amber">
                <input
                  type="radio"
                  name="seatPreference"
                  value="aisle"
                  className="rounded text-railway-forest focus:ring-railway-amber"
                />
                Aisle
              </label>
              <label className="flex items-center gap-2 cursor-pointer rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest transition-all hover:border-railway-amber">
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
            <label className="text-railway-slate/70 text-xs font-medium uppercase tracking-wider">
              Special Requirements
            </label>
            <textarea
              name="specialRequirements"
              placeholder="Any special assistance or meal requirements..."
              rows={3}
              className="w-full rounded-xl border border-railway-forest/15 px-4 py-3 text-sm text-railway-forest outline-none focus:border-railway-amber focus:ring-2 focus:ring-railway-amber/20"
            />
          </div>

          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              name="termsAccepted"
              className="rounded text-railway-forest focus:ring-railway-amber mt-0.5"
              required
            />
            <label className="text-sm text-railway-slate/70 leading-relaxed">
              I agree to the terms and conditions and confirm that the passenger
              information provided is accurate.
            </label>
          </div>
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-railway-amber text-railway-forest rounded-2xl py-4 font-bold shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg active:scale-95"
      >
        Continue to Payment
      </button>
    </form>
  )
}
