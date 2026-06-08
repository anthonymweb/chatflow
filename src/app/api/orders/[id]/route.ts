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

    const order = await prisma.order.updateMany({
      where: { id, businessId },
      data: {
        status: body.status,
        amount: body.amount,
        items: body.items ? JSON.stringify(body.items) : undefined,
      },
    })

    if (order.count === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update order error:", error)
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const { id } = await params
    await prisma.order.deleteMany({
      where: { id, businessId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete order error:", error)
    return NextResponse.json({ error: "Failed to delete order" }, { status: 500 })
  }
}
