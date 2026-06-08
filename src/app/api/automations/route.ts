import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const rules = await prisma.automationRule.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(rules)
  } catch (error) {
    console.error("Automations error:", error)
    return NextResponse.json({ error: "Failed to load automations" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const body = await req.json()
    const rule = await prisma.automationRule.create({
      data: {
        keyword: body.keyword,
        response: body.response,
        businessId,
      },
    })

    return NextResponse.json(rule, { status: 201 })
  } catch (error) {
    console.error("Create automation error:", error)
    return NextResponse.json({ error: "Failed to create automation" }, { status: 500 })
  }
}


