import { ErrorPage } from "@/components/shared/ErrorPage"
import { ShieldAlert } from "lucide-react"


export default function UnauthorizedPage() {
  return (
    <ErrorPage
      code="403"
      title="Access denied"
      description="You do not have permission to do this."
      icon={ShieldAlert}
    />
  )
}