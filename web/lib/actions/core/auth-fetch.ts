import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

export const getSession = async () => {
  return auth.api.getSession({ headers: await headers() })
}

export const getToken = async () => {
  const session = await getSession()

  if (!session?.session?.token) {
    redirect("/unauthorized")
  }
  return session.session.token
}

// GET-এর জন্য
export const authFetch = async (url: string) => {
  const token = await getToken()

  const res = await fetch(url, {
    cache: "no-store",
    headers: { authorization: `Bearer ${token}` },
  })

  if (res.status === 401 || res.status === 403) {
    redirect("/unauthorized")
  }
  return res
}

// POST / PATCH / DELETE-এর জন্য
export const protectMutation = async (url: string, method: string, data?: unknown) => {
  const token = await getToken()

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: data ? JSON.stringify(data) : null,
  })

  if (res.status === 401 || res.status === 403) {
    redirect("/unauthorized")
  }
  return res
}

export const requireRole = async (role: string) => {
  const session = await getSession()

  if (!session || session.user.role !== role) {
    redirect("/unauthorized")
  }
}