"use client"

export const dynamic = "force-dynamic"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { formatDate } from "@/lib/utils"
import { Building2, Users, CreditCard, ShieldAlert } from "lucide-react"
import { PageContainer } from "@/components/layout/page-container"

interface BusinessSummary {
  id: string
  businessName: string
  suspended: boolean
  owner: { id: string; fullName: string; email: string } | null
  _count: { customers: number; orders: number; bookings: number }
}

interface UserSummary {
  id: string
  fullName: string
  email: string
  role: string
  createdAt: string
  business: { businessName: string } | null
}

interface SubscriptionSummary {
  id: string
  plan: string
  active: boolean
  startDate: string
  endDate: string | null
  business: { businessName: string } | null
}

interface AdminData {
  businesses: BusinessSummary[]
  users: UserSummary[]
  subscriptions: SubscriptionSummary[]
}

export default function AdminPage() {
  const [data, setData] = useState<AdminData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/admin")
      .then((r) => r.json())
      .then((d) => {
        if (d?.businesses) setData(d)
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [])

  async function toggleSuspend(businessId: string, suspended: boolean) {
    const res = await fetch("/api/admin", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ businessId, suspended: !suspended }),
    })
    if (res.ok) {
      toast.success(`Business ${suspended ? "unsuspended" : "suspended"}`)
      setData((prev) =>
        prev
          ? {
              ...prev,
              businesses: prev.businesses.map((b) =>
                b.id === businessId ? { ...b, suspended: !suspended } : b
              ),
            }
          : prev
      )
    }
  }

  if (loading) return <PageContainer><div className="text-center text-muted-foreground py-8">Loading...</div></PageContainer>
  if (!data) return <PageContainer><div className="text-center text-muted-foreground py-8">Failed to load admin data</div></PageContainer>

  const stats = [
    { label: "Total Businesses", value: data.businesses.length, icon: Building2 },
    { label: "Total Users", value: data.users.length, icon: Users },
    { label: "Active Subscriptions", value: data.subscriptions.filter((s) => s.active).length, icon: CreditCard },
    { label: "Suspended", value: data.businesses.filter((b) => b.suspended).length, icon: ShieldAlert },
  ]

  return (
    <PageContainer>
      <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Admin Panel</h2>
        <p className="text-sm text-muted-foreground mt-1">Manage your platform</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Card key={s.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{s.label}</CardTitle>
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{s.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Tabs defaultValue="businesses">
        <TabsList>
          <TabsTrigger value="businesses">Businesses</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
        </TabsList>

        <TabsContent value="businesses">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-medium">Name</TableHead>
                    <TableHead className="font-medium">Owner</TableHead>
                    <TableHead className="font-medium">Customers</TableHead>
                    <TableHead className="font-medium">Orders</TableHead>
                    <TableHead className="font-medium">Bookings</TableHead>
                    <TableHead className="font-medium">Status</TableHead>
                    <TableHead className="text-right font-medium">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.businesses.map((b) => (
                    <TableRow key={b.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium">{b.businessName}</TableCell>
                      <TableCell>{b.owner?.fullName || "-"}</TableCell>
                      <TableCell>{b._count?.customers}</TableCell>
                      <TableCell>{b._count?.orders}</TableCell>
                      <TableCell>{b._count?.bookings}</TableCell>
                      <TableCell>
                        <Badge variant={b.suspended ? "destructive" : "success"}>
                          {b.suspended ? "Suspended" : "Active"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant={b.suspended ? "outline" : "destructive"}
                          size="sm"
                          onClick={() => toggleSuspend(b.id, b.suspended)}
                        >
                          {b.suspended ? "Unsuspend" : "Suspend"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-medium">Name</TableHead>
                    <TableHead className="font-medium">Email</TableHead>
                    <TableHead className="font-medium">Role</TableHead>
                    <TableHead className="font-medium">Business</TableHead>
                    <TableHead className="font-medium">Joined</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.users.map((u) => (
                    <TableRow key={u.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium">{u.fullName}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell className="capitalize">{u.role}</TableCell>
                      <TableCell>{u.business?.businessName || "-"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(u.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscriptions">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-medium">Business</TableHead>
                    <TableHead className="font-medium">Plan</TableHead>
                    <TableHead className="font-medium">Status</TableHead>
                    <TableHead className="font-medium">Start Date</TableHead>
                    <TableHead className="font-medium">End Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.subscriptions.map((s) => (
                    <TableRow key={s.id} className="hover:bg-muted/30">
                      <TableCell className="font-medium">{s.business?.businessName}</TableCell>
                      <TableCell className="capitalize">{s.plan}</TableCell>
                      <TableCell>
                        <Badge variant={s.active ? "success" : "secondary"}>
                          {s.active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(s.startDate)}</TableCell>
                      <TableCell>{s.endDate ? formatDate(s.endDate) : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
    </PageContainer>
  )
}
