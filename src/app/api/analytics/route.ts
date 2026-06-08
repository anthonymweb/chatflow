import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/auth-helpers"

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const businessId = user.businessId || user.business?.id
    if (!businessId) return NextResponse.json({ error: "No business found" }, { status: 404 })

    const [totalCustomers, totalConversations, totalBookings, totalOrders, messages, orders, bookings] =
      await Promise.all([
        prisma.customer.count({ where: { businessId } }),
        prisma.conversation.count({ where: { businessId } }),
        prisma.booking.count({ where: { businessId } }),
        prisma.order.count({ where: { businessId } }),
        prisma.message.findMany({
          where: { businessId },
          orderBy: { createdAt: "asc" },
          select: { createdAt: true },
        }),
        prisma.order.findMany({
          where: { businessId },
          orderBy: { createdAt: "asc" },
          select: { createdAt: true },
        }),
        prisma.booking.findMany({
          where: { businessId },
          orderBy: { createdAt: "asc" },
          select: { createdAt: true },
        }),
      ])

    const dailyMap = new Map<string, number>()
    messages.forEach((m) => {
      const date = new Date(m.createdAt).toLocaleDateString("en-UG")
      dailyMap.set(date, (dailyMap.get(date) || 0) + 1)
    })
    const recentMessages = Array.from(dailyMap.entries())
      .slice(-14)
      .map(([date, count]) => ({ date, count }))

    const weeklyMap = new Map<string, number>()
    orders.forEach((o) => {
      const d = new Date(o.createdAt)
      const week = `W${Math.ceil(d.getDate() / 7)} ${d.toLocaleString("default", { month: "short" })}`
      weeklyMap.set(week, (weeklyMap.get(week) || 0) + 1)
    })
    const weeklyOrders = Array.from(weeklyMap.entries()).map(([week, count]) => ({ week, count }))

    const monthlyMap = new Map<string, number>()
    bookings.forEach((b) => {
      const month = new Date(b.createdAt).toLocaleString("default", { month: "short", year: "2-digit" })
      monthlyMap.set(month, (monthlyMap.get(month) || 0) + 1)
    })
    const monthlyBookings = Array.from(monthlyMap.entries()).map(([month, count]) => ({ month, count }))

    return NextResponse.json({
      totalCustomers,
      totalConversations,
      totalBookings,
      totalOrders,
      recentMessages,
      weeklyOrders,
      monthlyBookings,
    })
  } catch (error) {
    console.error("Analytics error:", error)
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 })
  }
}
