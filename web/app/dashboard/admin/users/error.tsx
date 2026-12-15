"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Shield } from "lucide-react"

interface ErrorPageProps {
  error: Error
  reset: () => void
}

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps) {
  useEffect(() => {
    console.error("Dashboard users error:", error)
  }, [error])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-railway-forest">
          Manage Users
        </h2>
        <p className="text-railway-slate">
          View all registered users and their roles.
        </p>
      </div>

      <div className="bg-railway-white rounded-2xl border border-railway-forest/10 shadow-sm overflow-hidden p-6 text-center">
        <Shield className="size-12 mx-auto text-railway-slate mb-3" aria-hidden="true" />
        <p className="text-railway-slate text-sm">
          {error.message || "Something went wrong loading users."}
        </p>
        <Button onClick={() => reset()} variant="outline">
          Retry
        </Button>
      </div>
    </div>
  )
}
