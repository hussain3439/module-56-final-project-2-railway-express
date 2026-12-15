import { ErrorPage } from "@/components/shared/ErrorPage"
import { ShieldAlert } from "lucide-react"


export default function ForbiddenPage() {
  return (
    <ErrorPage
      code="403"
      title="Access denied"
      description="You do not have permission to view this page with your current role."
      icon={ShieldAlert}
    />
  )
}