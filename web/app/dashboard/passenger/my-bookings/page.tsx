import { getMyBookingsAction } from "@/lib/actions/booking"

const statusStyle: Record<string, string> = {
  unpaid: "bg-yellow-100 text-yellow-800",
  paid: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
}

const MyBookingPage = async () => {
  const bookings = await getMyBookingsAction()

  return (
    <div className="p-4 md:p-6">
      <h1 className="mb-4 text-2xl font-bold">My Bookings</h1>

      {bookings.length === 0 ? (
        <p className="text-gray-500">You have no bookings yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="px-4 py-3">Train</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Passengers</th>
                <th className="px-4 py-3">Total (BDT)</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id} className="border-t">
                  <td className="px-4 py-3">
                    {b.trainName}
                    <div className="text-xs text-gray-500">{b.trainNumber}</div>
                  </td>
                  <td className="px-4 py-3">
                    {b.origin} → {b.destination}
                  </td>
                  <td className="px-4 py-3">{b.date}</td>
                  <td className="px-4 py-3">
                    {b.departureTime} - {b.arrivalTime}
                  </td>
                  <td className="px-4 py-3">{b.passengers}</td>
                  <td className="px-4 py-3">{b.fare * b.passengers}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${statusStyle[b.status]}`}
                    >
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default MyBookingPage