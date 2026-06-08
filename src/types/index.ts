export type UserRole = "owner" | "staff" | "admin"

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled"

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled"

export type MessageSender = "customer" | "business"

export type ConversationStatus = "open" | "closed"

export type SubscriptionPlan = "starter" | "business" | "premium"

export interface DashboardStats {
  totalCustomers: number
  totalConversations: number
  totalBookings: number
  totalOrders: number
  recentMessages: { date: string; count: number }[]
  weeklyOrders: { week: string; count: number }[]
  monthlyBookings: { month: string; count: number }[]
}
