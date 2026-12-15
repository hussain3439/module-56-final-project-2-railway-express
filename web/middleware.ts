import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "@/lib/auth"

export async function middleware(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  })

  const pathname = request.nextUrl.pathname

  // Protect all dashboard routes
  if (pathname.startsWith("/dashboard")) {
    // Not logged in → redirect to login
    if (!session) {
      return NextResponse.redirect(new URL("/auth/login", request.url))
    }

    const role = session.user.role as string

    // Admin-only routes
    if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }

    // Operator-only routes
    if (pathname.startsWith("/dashboard/operator") && role !== "operator") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }

    // Passenger-only routes
    if (pathname.startsWith("/dashboard/passenger") && role !== "passenger") {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
