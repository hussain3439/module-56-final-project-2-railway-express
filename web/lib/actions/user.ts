"use server"

import { revalidatePath } from "next/cache"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000"

export type UserRow = {
  _id: string
  name: string | null
  email: string
  image: string | null
  role: "passenger" | "operator" | "admin"
}

async function getUsers(): Promise<UserRow[]> {
  const res = await fetch(`${API_BASE}/api/v1/users`, {
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch users: ${res.status}`)
  }

  const { data } = await res.json()
  return data as UserRow[]
}

// role বদলানোর জন্য Express-এর PATCH route ডাকে
export async function updateUserRole(userId: string, role: string) {
  const res = await fetch(`${API_BASE}/api/v1/users/${userId}/role`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { success: false, message: body.error ?? "Failed to update role" }
  }

  // পেজের তালিকা নতুন ডেটা দিয়ে আবার আনো
  revalidatePath("/dashboard/admin/users")
  return { success: true, message: "Role updated successfully" }
}

export { getUsers }
