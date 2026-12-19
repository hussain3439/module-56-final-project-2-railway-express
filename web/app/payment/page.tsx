
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getBookingByIdAction } from "@/lib/actions/booking";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import PayNowButton from "@/components/shared/payment-button/PayNowButton";


type PaymentPageParams = {
  bookingId?: string;
};

export default async function PaymentPage({searchParams}: {searchParams: Promise<PaymentPageParams>;}) {
  const params = await searchParams;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/login");

  if (!params.bookingId) {
    return <p className="p-10 text-center">No booking selected.</p>;
  }

  let booking;

  try {
    booking = await getBookingByIdAction(params.bookingId);
  } catch {
    return <p className="p-10 text-center">Failed to load booking.</p>;
  }

  if (!booking) {
    return <p className="p-10 text-center">Booking not found.</p>;
  }

  const total = booking.fare * booking.passengers;

  return (
    <main className="min-h-screen bg-railway-forest/5 px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-6">

        <Link
          href="/search"
          className="inline-flex text-sm font-medium text-railway-forest hover:text-railway-amber"
        >
          ← Back to Search
        </Link>

        {/* Heading */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-railway-amber">
            Railway Express
          </p>
          <h1 className="mt-2 text-3xl font-bold text-railway-forest">
            Review & Pay
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your booking details before payment.
          </p>
        </div>

        {/* Booking Summary */}
        <Card className="border-railway-forest/10 shadow-md">
          <CardHeader className="bg-railway-forest text-white rounded-t-xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl">
                  {booking.trainName}
                </CardTitle>
                <p className="mt-1 text-sm text-white/70">
                  Train #{booking.trainNumber}
                </p>
              </div>

              <Badge
                className={
                  booking.status === "paid"
                    ? "bg-green-600"
                    : booking.status === "cancelled"
                      ? "bg-red-600"
                      : "bg-railway-amber text-railway-forest"
                }
              >
                {booking.status}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-6">

            {/* Route */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">FROM</p>
                <h3 className="mt-1 font-bold text-railway-forest">
                  {booking.origin}
                </h3>
                <p className="text-sm">{booking.departureTime}</p>
              </div>

              <div className="text-right">
                <p className="text-xs text-muted-foreground">TO</p>
                <h3 className="mt-1 font-bold text-railway-forest">
                  {booking.destination}
                </h3>
                <p className="text-sm">{booking.arrivalTime}</p>
              </div>
            </div>

            <Separator />

            {/* Booking Info */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Booking ID</p>
                <p className="mt-1 break-all text-sm font-semibold">
                  {booking._id}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Journey Date</p>
                <p className="mt-1 font-semibold">{booking.date}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Passengers</p>
                <p className="mt-1 font-semibold">{booking.passengers}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Seat Preference</p>
                <p className="mt-1 font-semibold capitalize">
                  {booking.seatPreference}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Contact Phone</p>
                <p className="mt-1 font-semibold">{booking.contactPhone}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Contact Email</p>
                <p className="mt-1 break-all font-semibold">
                  {booking.contactEmail}
                </p>
              </div>
            </div>

            <Separator />

            {/* Passengers */}
            <div>
              <h3 className="mb-3 font-bold text-railway-forest">
                Passenger Details
              </h3>

              <div className="space-y-3">
                {booking.passengerDetails.map((passenger, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-lg bg-railway-forest/5 p-3"
                  >
                    <div>
                      <p className="font-semibold">
                        {index + 1}. {passenger.fullName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Age: {passenger.age} · {passenger.gender}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Payment */}
        <Card className="border-railway-forest bg-railway-forest text-black shadow-lg">
          <CardContent className="space-y-5 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-black/80">Total Amount</p>
                <p className="text-xs text-black/80">
                  {booking.passengers} × ৳{booking.fare}
                </p>
              </div>

              <p className="text-3xl font-bold text-railway-amber">
                ৳{total}
              </p>
            </div>

            <Separator className="bg-black/80" />

            <PayNowButton status={booking.status} />

            <p className="text-center text-xs text-black/80">
              Secure payment · Railway Express
            </p>
          </CardContent>
        </Card>

      </div>
    </main>
  );
}
