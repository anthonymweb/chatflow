import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const { searchParams } = new URL(req.url)
    const conversationId = searchParams.get("conversationId")

    if (!conversationId) {
      return NextResponse.json({ error: "conversationId required" }, { status: 400 })
    }

    const messages = await prisma.message.findMany({
      where: { conversationId, businessId },
      orderBy: { createdAt: "asc" },
      include: { senderUser: { select: { fullName: true } } },
    })

    return NextResponse.json(messages)
  } catch (error) {
    console.error("Messages error:", error)
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const { conversationId, content } = await req.json()

    if (!conversationId || !content) {
      return NextResponse.json({ error: "conversationId and content required" }, { status: 400 })
    }

    // Verify conversation belongs to business
    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, businessId },
      include: { customer: true },
    })

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
    }

    const message = await prisma.message.create({
      data: {
        content,
        sender: "business",
        senderId: user.id,
        conversationId,
        businessId,
      },
    })

    // Check auto-reply rules for simulated customer messages
    // (Auto-reply is triggered on customer messages, not business replies)

    // Update conversation updatedAt
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    })

    return NextResponse.json(message, { status: 201 })
  } catch (error) {
    console.error("Send message error:", error)
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
  }
}
