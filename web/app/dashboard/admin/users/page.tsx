import { Search } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getUsers } from "@/lib/actions/user"
import { UserActions } from "./_components/UserAction"


type Role = "passenger" | "operator" | "admin"

// প্রতিটা role-এর badge-এর রং
const roleStyles: Record<Role, string> = {
  passenger: "bg-railway-forest/10 text-railway-forest border-railway-forest/20",
  operator: "bg-railway-amber/10 text-railway-amber border-railway-amber/20",
  admin: "bg-railway-slate/10 text-railway-slate border-railway-slate/20",
}

export default async function UserManagementPage({searchParams,}: {searchParams: Promise<{ q?: string }>}) {
  const { q = "" } = await searchParams
  const users = await getUsers()

  // নাম বা email দিয়ে ছাঁকো
  const search = q.toLowerCase()
  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search) ||
      u.email.toLowerCase().includes(search)
  )

  return (
    <div className="space-y-6">
      {/* উপরের অংশ: শিরোনাম + search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-heading text-railway-forest text-2xl font-bold">
            Manage Users
          </h2>
          <p className="text-muted-foreground text-sm">
            {filteredUsers.length} users found
          </p>
        </div>

        <form method="get" className="relative w-full sm:w-72">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Search by name or email..."
            className="pl-9"
          />
        </form>
      </div>

      {/* টেবিল */}
      <div className="bg-railway-white overflow-hidden rounded-2xl border shadow-sm">
        {/* table-fixed: ভেতরের লেখা বদলালেও column-এর মাপ বদলাবে না */}
        <Table className="table-fixed">
          <TableHeader>
            <TableRow className="bg-railway-forest/5 hover:bg-railway-forest/5">
              <TableHead className="px-6">User</TableHead>
              <TableHead className="hidden px-6 md:table-cell">Email</TableHead>
              <TableHead className="w-36 px-6">Role</TableHead>
              <TableHead className="w-20 px-6 text-right">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-muted-foreground h-32 text-center"
                >
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => {
                const role = (user.role ?? "passenger") as Role

                return (
                  <TableRow key={user._id}>
                    {/* ছবি + নাম */}
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage
                            src={user.image ?? undefined}
                            alt={user.name ?? "User"}
                          />
                          <AvatarFallback className="bg-railway-amber text-railway-forest font-bold">
                            {user.name?.charAt(0).toUpperCase() ?? "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {user.name ?? "Unknown User"}
                          </p>
                          {/* মোবাইলে email নামের নিচে দেখাবে */}
                          <p className="text-muted-foreground truncate text-xs md:hidden">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    {/* Email (মোবাইলে লুকানো) */}
                    <TableCell className="text-muted-foreground hidden truncate px-6 md:table-cell">
                      {user.email}
                    </TableCell>

                    {/* Role badge: সব badge সমান চওড়া */}
                    <TableCell className="px-6">
                      <Badge
                        variant="outline"
                        className={`w-24 justify-center capitalize ${roleStyles[role] ?? ""}`}
                      >
                        {role}
                      </Badge>
                    </TableCell>

                    {/* ... বাটন */}
                    <TableCell className="px-6 text-right">
                      <UserActions userId={user._id} currentRole={role} />
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}