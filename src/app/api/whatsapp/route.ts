import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const account = await prisma.whatsAppAccount.findUnique({
      where: { businessId },
    })

    return NextResponse.json(account || { status: "disconnected" })
  } catch (error) {
    console.error("WhatsApp GET error:", error)
    return NextResponse.json({ error: "Failed to load WhatsApp account" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const body = await req.json()

    if (!body.phoneNumber) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 })
    }

    const existing = await prisma.whatsAppAccount.findUnique({
      where: { businessId },
    })

    if (existing) {
      const account = await prisma.whatsAppAccount.update({
        where: { businessId },
        data: {
          phoneNumber: body.phoneNumber,
          displayName: body.displayName || null,
          status: "connected",
        },
      })
      return NextResponse.json(account)
    }

    const account = await prisma.whatsAppAccount.create({
      data: {
        phoneNumber: body.phoneNumber,
        displayName: body.displayName || null,
        status: "connected",
        businessId,
      },
    })

    return NextResponse.json(account, { status: 201 })
  } catch (error) {
    console.error("WhatsApp connect error:", error)
    return NextResponse.json({ error: "Failed to connect WhatsApp" }, { status: 500 })
  }
}
