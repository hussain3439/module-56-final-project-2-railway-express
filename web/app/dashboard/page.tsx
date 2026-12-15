import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  // নicherədd-free: logged-in নاقشة নaylor না হলে layout-এ redirect হবে
  if (!session) {
    redirect("/auth/login")
  }

  // ইউজারের রোল অনুযায়ী ড্যাশবোর্ডে পাঠাও
  const role = session.user.role as string

  if (role === "admin") {
    redirect("/dashboard/admin")
  } else if (role === "operator") {
    redirect("/dashboard/operator")
  } else {
    redirect("/dashboard/passenger")
  }
}
