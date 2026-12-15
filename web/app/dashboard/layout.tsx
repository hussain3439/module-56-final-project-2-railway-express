import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { SidebarProvider } from "@/components/ui/sidebar"
import { auth } from "@/lib/auth"
import DashboardHeader from "./_components/DashboardHeader"
import { DashboardSidebar } from "./_components/DashboardLayout"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // সার্ভারে session আনো
  const session = await auth.api.getSession({ headers: await headers() })

  // login করা না থাকলে login পেজে পাঠাও (auth folder-এ আছে)
  if (!session) {
    redirect("/auth/login")
  }

  return (
    <SidebarProvider>
      <DashboardSidebar />
      <main className="min-w-0 flex-1">
        <DashboardHeader />
        <div className="p-4 sm:p-6">{children}</div>
      </main>
    </SidebarProvider>
  )
}
