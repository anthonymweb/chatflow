import { auth } from "@/lib/auth"

const protectedPaths = [
  "/dashboard",
  "/inbox",
  "/customers",
  "/bookings",
  "/orders",
  "/automations",
  "/subscription",
  "/settings",
  "/admin",
]

export default auth((req) => {
  if (!req.auth) {
    const path = req.nextUrl.pathname
    if (protectedPaths.some((p) => path === p || path.startsWith(p + "/"))) {
      const url = new URL("/login", req.url)
      return Response.redirect(url)
    }
  }
})

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/inbox/:path*",
    "/customers/:path*",
    "/bookings/:path*",
    "/orders/:path*",
    "/automations/:path*",
    "/subscription/:path*",
    "/settings/:path*",
    "/admin/:path*",
  ],
}
