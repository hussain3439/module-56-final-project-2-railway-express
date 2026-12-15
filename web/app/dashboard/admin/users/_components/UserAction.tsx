"use client"

import { useTransition } from "react"
import { Check, MoreHorizontal } from "lucide-react"
import { toast } from "sonner"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { updateUserRole } from "@/lib/actions/user"
import { useSession } from "@/lib/auth-client"

const ROLES = ["passenger", "operator", "admin"] as const
type Role = (typeof ROLES)[number]

export function UserActions({userId, currentRole,}: {userId: string, currentRole: Role}) {
  const { data: session } = useSession()
  const [isPending, startTransition] = useTransition() // etar karone user eksathe 2 bar chap dilew kichu hobe na...

  // নিজের সারিতে role বদলানো যাবে না
  const isOwnRow = session?.user.id === userId

  function handleChange(role: Role) {
    if (role === currentRole) return // একই role হলে কিছু করো না

    startTransition(async () => {
      const result = await updateUserRole(userId, role)

      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error(result.message)
      }
    })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={isOwnRow || isPending}
        aria-label="Change role"
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      >
        <MoreHorizontal />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        {ROLES.map((role) => (
          <DropdownMenuItem
            key={role}
            onClick={() => handleChange(role)}
            className="capitalize"
          >
            {role}
            {role === currentRole && <Check className="ml-auto size-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}