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

    const result = await prisma.automationRule.updateMany({
      where: { id, businessId },
      data: {
        keyword: body.keyword,
        response: body.response,
        active: body.active,
      },
    })

    if (result.count === 0) {
      return NextResponse.json({ error: "Rule not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Update automation error:", error)
    return NextResponse.json({ error: "Failed to update automation" }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const { id } = await params
    await prisma.automationRule.deleteMany({
      where: { id, businessId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete automation error:", error)
    return NextResponse.json({ error: "Failed to delete automation" }, { status: 500 })
  }
}
