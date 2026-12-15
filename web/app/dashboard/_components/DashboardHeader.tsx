"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { signOut, useSession } from "@/lib/auth-client"

export default function DashboardHeader() {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const user = session?.user

  async function handleSignOut() {
    const { error } = await signOut()

    if (error) {
      toast.error(error.message || "Sign out failed!")
      return
    }

    toast.success("Signed out successfully!")
    router.push("/login")
    router.refresh()
  }

  return (
    <header className="bg-railway-white sticky top-0 z-20 flex items-center justify-between border-b px-4 py-3 sm:px-6">
      {/* বাম: মেনু খোলার বাটন */}
      <SidebarTrigger />

      {/* ডান: ইউজার + sign out */}
      <div className="flex items-center gap-3">
        {isPending ? (
          <Skeleton className="h-9 w-40" />
        ) : (
          user && (
            <>
              <div className="hidden text-right text-sm sm:block">
                <p className="font-semibold">{user.name}</p>
                <p className="text-muted-foreground text-xs capitalize">{user.role}</p>
                {user.email && (
                  <p className="text-muted-foreground text-xs">{user.email}</p>
                )}
              </div>

              <Avatar>
                <AvatarImage src={user.image ?? undefined} alt={user.name} />
                <AvatarFallback className="bg-railway-amber text-railway-forest font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <Button variant="outline" size="sm" onClick={handleSignOut}>
                Sign out
              </Button>
            </>
          )
        )}
      </div>
    </header>
  )
}