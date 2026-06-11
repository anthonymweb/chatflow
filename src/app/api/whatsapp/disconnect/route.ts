import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"

export async function POST() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    await prisma.whatsAppAccount.deleteMany({
      where: { businessId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("WhatsApp disconnect error:", error)
    return NextResponse.json({ error: "Failed to disconnect WhatsApp" }, { status: 500 })
  }
}
