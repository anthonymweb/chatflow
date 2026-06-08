import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const subscription = await prisma.subscription.findUnique({
      where: { businessId },
    })

    return NextResponse.json(subscription)
  } catch (error) {
    console.error("Subscription error:", error)
    return NextResponse.json({ error: "Failed to load subscription" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const { plan } = await req.json()

    if (!["starter", "business", "premium"].includes(plan)) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 })
    }

    const subscription = await prisma.subscription.upsert({
      where: { businessId },
      update: { plan, active: true },
      create: {
        businessId,
        plan,
        active: true,
      },
    })

    return NextResponse.json(subscription)
  } catch (error) {
    console.error("Subscription update error:", error)
    return NextResponse.json({ error: "Failed to update subscription" }, { status: 500 })
  }
}
