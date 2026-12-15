import { ErrorPage } from "@/components/shared/ErrorPage"
import { TrainFront } from "lucide-react"


export default function NotFound() {
  return (
    <ErrorPage
      code="404"
      title="Page not found"
      description="The page you are looking for does not exist or you need to sign in first."
      icon={TrainFront}
    />
  )
}