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
    const customerId = searchParams.get("customerId")

    const where: Prisma.ConversationWhereInput = { businessId }
    if (customerId) where.customerId = customerId

    const conversations = await prisma.conversation.findMany({
      where,
      include: {
        customer: true,
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        _count: {
          select: { messages: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    })

    return NextResponse.json(conversations)
  } catch (error) {
    console.error("Conversations error:", error)
    return NextResponse.json({ error: "Failed to load conversations" }, { status: 500 })
  }
}
