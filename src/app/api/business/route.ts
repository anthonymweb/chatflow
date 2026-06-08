import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const business = await prisma.business.findUnique({
      where: { id: businessId },
      include: { subscription: true, staff: { select: { id: true, fullName: true, email: true, role: true } } },
    })

    return NextResponse.json(business)
  } catch (error) {
    console.error("Business error:", error)
    return NextResponse.json({ error: "Failed to load business" }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const body = await req.json()

    const business = await prisma.business.update({
      where: { id: businessId },
      data: {
        businessName: body.businessName,
        phoneNumber: body.phoneNumber,
        email: body.email,
        industry: body.industry,
        address: body.address,
        logo: body.logo,
      },
    })

    return NextResponse.json(business)
  } catch (error) {
    console.error("Update business error:", error)
    return NextResponse.json({ error: "Failed to update business" }, { status: 500 })
  }
}
