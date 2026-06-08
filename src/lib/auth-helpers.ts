import { auth } from "./auth"
import { prisma } from "./prisma"

export async function getCurrentUser() {
  const session = await auth()
  if (!session?.user?.id) return null

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { business: true },
  })

  return user
}

export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) throw new Error("Unauthorized")
  return user
}

export async function requireAdmin() {
  const user = await requireAuth()
  if (user.role !== "admin") throw new Error("Forbidden")
  return user
}

export async function getBusinessId(): Promise<string | null> {
  const user = await getCurrentUser()
  if (!user) return null
  if (user.role === "admin") return null
  return user.businessId || user.business?.id || null
}
