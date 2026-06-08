import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const { id } = await params
    const body = await req.json()

    const booking = await prisma.booking.updateMany({
      where: { id, businessId },
      data: {
        service: body.service,
        date: body.date ? new Date(body.date) : undefined,
        time: body.time,
        status: body.status,
        notes: body.notes,
        customerId: body.customerId,
      },
    })

    if (booking.count === 0) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update booking error:", error)
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const { id } = await params
    await prisma.booking.deleteMany({
      where: { id, businessId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete booking error:", error)
    return NextResponse.json({ error: "Failed to delete booking" }, { status: 500 })
  }
}
