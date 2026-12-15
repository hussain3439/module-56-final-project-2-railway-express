import { NextResponse, type NextRequest } from "next/server"
import { auth } from "@/lib/auth"

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  })

   // session না থাকলে 404
  if (!session) {
    return NextResponse.rewrite(new URL("/404", request.url), { status: 404 })
  }

  const role = session.user.role as string
  const pathname = request.nextUrl.pathname

  // কোন পেজে কোন role ঢুকতে পারবে
  const isWrongRole =
    (pathname.startsWith("/dashboard/admin") && role !== "admin") ||
    (pathname.startsWith("/dashboard/operator") && role !== "operator") ||
    (pathname.startsWith("/dashboard/passenger") && role !== "passenger")

 // session আছে কিন্তু role মেলেনি, তাহলে 403
  if (isWrongRole) {
    return NextResponse.rewrite(new URL("/403", request.url), { status: 403 })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}