import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const [businesses, users, subscriptions] = await Promise.all([
      prisma.business.findMany({
        include: {
          owner: { select: { id: true, fullName: true, email: true } },
          _count: { select: { customers: true, orders: true, bookings: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        include: { business: { select: { businessName: true } } },
      }),
      prisma.subscription.findMany({
        include: { business: { select: { businessName: true } } },
      }),
    ])

    return NextResponse.json({ businesses, users, subscriptions })
  } catch (error) {
    console.error("Admin error:", error)
    return NextResponse.json({ error: "Failed to load admin data" }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { businessId, suspended } = await req.json()
    await prisma.business.update({
      where: { id: businessId },
      data: { suspended },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Admin update error:", error)
    return NextResponse.json({ error: "Failed to update business" }, { status: 500 })
  }
}
