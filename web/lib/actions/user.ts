"use server"

import { revalidatePath } from "next/cache"
import { authFetch, protectMutation } from "./core/auth-fetch"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL

export type UserRow = {
  _id: string
  name: string | null
  email: string
  image: string | null
  role: "passenger" | "operator" | "admin"
}

async function getUsers(): Promise<UserRow[]> {
  const api = `${API_BASE}/api/v1/users`
  const res = await authFetch(api)

  if (!res.ok) {
    throw new Error(`Failed to fetch users: ${res.status}`)
  }

  const json = await res.json()
  return json.data // Express { data: users } পাঠায়, তাই ভেতরের array নিলাম
}

// role বদলানোর জন্য Express-এর PATCH route ডাকে
export async function updateUserRole(userId: string, role: string) {
  const res = await protectMutation(
    `${API_BASE}/api/v1/users/${userId}/role`,
    "PATCH",
    { role }
  )

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { success: false, message: body.error ?? "Failed to update role" }
  }

  // পেজের তালিকা নতুন ডেটা দিয়ে আবার আনো
  revalidatePath("/dashboard/admin/users")
  return { success: true, message: "Role updated successfully" }
}

export { getUsers }
