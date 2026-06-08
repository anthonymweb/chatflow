import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"
import type { Prisma } from "@prisma/client"

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const { searchParams } = new URL(req.url)
    const month = searchParams.get("month")
    const year = searchParams.get("year")

    const where: Prisma.BookingWhereInput = { businessId }
    if (month && year) {
      const start = new Date(parseInt(year), parseInt(month) - 1, 1)
      const end = new Date(parseInt(year), parseInt(month), 1)
      where.date = { gte: start, lt: end }
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: { customer: true },
      orderBy: { date: "desc" },
    })

    return NextResponse.json(bookings)
  } catch (error) {
    console.error("Bookings error:", error)
    return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const body = await req.json()
    const booking = await prisma.booking.create({
      data: {
        service: body.service,
        date: new Date(body.date),
        time: body.time,
        status: body.status || "pending",
        notes: body.notes,
        customerId: body.customerId,
        businessId,
        createdById: user.id,
      },
      include: { customer: true },
    })

    return NextResponse.json(booking, { status: 201 })
  } catch (error) {
    console.error("Create booking error:", error)
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 })
  }
}
