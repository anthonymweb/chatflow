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
    const search = searchParams.get("search") || ""

    const customers = await prisma.customer.findMany({
      where: {
        businessId,
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { phone: { contains: search } },
                { email: { contains: search } },
              ],
            }
          : {}),
      },
      include: {
        _count: {
          select: { conversations: true, bookings: true, orders: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(customers)
  } catch (error) {
    console.error("Customers error:", error)
    return NextResponse.json({ error: "Failed to load customers" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const body = await req.json()
    const customer = await prisma.customer.create({
      data: {
        name: body.name,
        phone: body.phone,
        email: body.email,
        tags: body.tags,
        notes: body.notes,
        businessId,
      },
    })

    // Create a conversation for the new customer
    await prisma.conversation.create({
      data: {
        customerId: customer.id,
        businessId,
        subject: `Conversation with ${customer.name}`,
      },
    })

    return NextResponse.json(customer, { status: 201 })
  } catch (error) {
    console.error("Create customer error:", error)
    return NextResponse.json({ error: "Failed to create customer" }, { status: 500 })
  }
}
