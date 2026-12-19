"use client"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  Building2,
  Home,
  LayoutDashboard,
  Ticket,
  TrainFront,
  User,
  Users,
} from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "@/lib/auth-client"

type Role = "passenger" | "operator" | "admin"

type MenuItem = {
  name: string
  url: string
  icon: React.ElementType
}

// Role-specific menu links
const passengerLinks: MenuItem[] = [
  { name: "Dashboard", url: "/dashboard/passenger", icon: LayoutDashboard },
  { name: "Search Trains", url: "/search", icon: TrainFront },
  { name: "My Bookings", url: "/dashboard/passenger/my-bookings", icon: Ticket },
  { name: "Profile", url: "/dashboard/passenger/profile", icon: User },
]

const operatorLinks: MenuItem[] = [
  { name: "Dashboard", url: "/dashboard/operator", icon: LayoutDashboard },
  { name: "Manage Trains", url: "/dashboard/operator/trains", icon: TrainFront },
  { name: "Create Trains", url: "/dashboard/operator/create", icon: TrainFront },
  { name: "Manage Schedules", url: "/dashboard/operator/schedules", icon: Ticket },
  { name: "View Bookings", url: "/dashboard/operator/bookings", icon: Users },
]

const adminLinks: MenuItem[] = [
  { name: "Dashboard", url: "/dashboard/admin", icon: LayoutDashboard },
  { name: "Manage Users", url: "/dashboard/admin/users", icon: Users },
  { name: "Stations", url: "/dashboard/admin/stations", icon: Building2 },
  { name: "Reports", url: "/dashboard/admin/reports", icon: BarChart3 },
]

function getLinksByRole(role: Role): MenuItem[] {
  switch (role) {
    case "admin":
      return adminLinks
    case "operator":
      return operatorLinks
    case "passenger":
      return passengerLinks
    default:
      return passengerLinks
  }
}

function isRole(value: unknown): value is Role {
  return value === "passenger" || value === "operator" || value === "admin"
}

export function DashboardSidebar() {
  const pathname = usePathname()
  const { data: session, isPending } = useSession()
  const { setOpenMobile } = useSidebar()

  // পেজ বদলালে মোবাইলে মেনু বন্ধ হয়ে যাবে
  useEffect(() => {
    setOpenMobile(false)
  }, [pathname, setOpenMobile])

  const role: Role = isRole(session?.user?.role) ? session.user.role : "passenger"
  const links = getLinksByRole(role)

  // Dashboard লিংক শুধু হুবহু মিললে active হবে, বাকিগুলো ভেতরের পেজেও active থাকবে
  const isActive = (url: string) =>
    url === `/dashboard/${role}`
      ? pathname === url
      : pathname === url || pathname.startsWith(`${url}/`)

  return (
    <Sidebar>
      {/* লোগো */}
      <SidebarHeader className="border-b px-4 py-5">
        <Link href="/" className="flex items-center gap-2">
          <span className="bg-railway-forest text-railway-white flex h-8 w-8 items-center justify-center rounded-md text-sm font-bold">
            F
          </span>
          <span className="text-railway-forest font-heading text-lg font-bold">
            FelTo Bondhu
          </span>
        </Link>
        <p className="text-xs text-railway-slate/60 mt-3 px-2 capitalize">
          {role}
        </p>
      </SidebarHeader>

      {/* মেনু */}
      <SidebarContent className="px-2 py-4">
        <SidebarGroup>
          <SidebarMenu className="gap-1">
            {isPending ? (
              // লোড হওয়ার সময় skeleton
              Array.from({ length: 4 }).map((_, i) => (
                <SidebarMenuItem key={i}>
                  <Skeleton className="h-10 w-full" />
                </SidebarMenuItem>
              ))
            ) : (
              <>
                {links.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      isActive={isActive(item.url)}
                      render={<Link href={item.url} />}
                    >
                      <item.icon />
                      <span>{item.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}

                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname === "/"}
                    render={<Link href="/" />}
                  >
                    <Home />
                    <span>Home</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </>
            )}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
