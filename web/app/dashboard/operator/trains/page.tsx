import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getTrainsAction } from "@/lib/actions/train"
import { Train } from "@/app/Types/type"
import DeleteTrains from "@/components/operator/DeleteTrains"

// async বলে সরাসরি await চলে
export default async function CreateTrainPage() {
  // server-এ data আনছি, useEffect লাগে না
  const result = await getTrainsAction()
  const trains: Train[] = result.data || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-railway-forest">My Trains</h1>
          <p className="text-railway-slate">
            Manage your trains. View details, update, or delete any train below.
          </p>
        </div>
        <Link href="/dashboard/operator/create">
          <Button variant="amber">New Train</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-railway-forest font-heading text-lg font-bold">
            Trains ({trains.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {trains.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-railway-slate/60 text-sm text-center">
                You haven&apos;t created any trains yet.
              </p>
              <Link href="/dashboard/operator/trains/create" className="mt-4">
                <Button variant="outline">Create your first train</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-railway-forest/5 border-b border-railway-forest/10">
                    {["Train number", "Train name", "Route", "Departure", "Fare (BDT)", "Created", "Action"].map(
                      (title) => (
                        <th key={title} className="px-6 py-4 text-sm font-semibold text-railway-slate">
                          {title}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {trains.map((train) => (
                    <tr
                      key={train._id}
                      className="border-b border-railway-forest/5 hover:bg-railway-cream/20 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm font-medium text-railway-forest">{train.trainNumber}</td>
                      <td className="px-6 py-4 text-sm text-railway-slate">{train.name}</td>
                      <td className="px-6 py-4 text-sm text-railway-slate">
                        {train.origin} → {train.destination}
                      </td>
                      <td className="px-6 py-4 text-sm text-railway-slate">{train.departureTime}</td>
                      <td className="px-6 py-4 text-sm text-railway-slate">৳{train.fare}</td>
                      <td className="px-6 py-4 text-sm text-railway-slate/60">
                        {/* Server-এর সময় নয়, বাংলাদেশের সময়ে তারিখ */}
                        {new Date(train.createdAt).toLocaleDateString("en-BD", { timeZone: "Asia/Dhaka" })}
                      </td>
                      <td className="px-6 py-4">
                        <DeleteTrains trainId={train._id} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}