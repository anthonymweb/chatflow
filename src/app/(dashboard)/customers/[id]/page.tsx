"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Mail, Phone, Calendar, Package, MessageSquare } from "lucide-react"
import { toast } from "sonner"
import { formatDate } from "@/lib/utils"
import { PageContainer } from "@/components/layout/page-container"

interface BookingSummary {
  id: string
  service: string
  date: string
  time: string
  status: string
}

interface OrderSummary {
  id: string
  orderNumber: string
  amount: number
  status: string
  createdAt: string
}

interface CustomerDetail {
  id: string
  name: string
  phone: string | null
  email: string | null
  tags: string | null
  notes: string | null
  createdAt: string
  _count: { conversations: number; bookings: number; orders: number }
  conversations: Record<string, unknown>[]
  bookings: BookingSummary[]
  orders: OrderSummary[]
}

export default function CustomerDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [customer, setCustomer] = useState<CustomerDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [form, setForm] = useState({ name: "", phone: "", email: "", tags: "", notes: "" })

  useEffect(() => {
    fetch(`/api/customers/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.id) {
          setCustomer(data)
          setForm({ name: data.name, phone: data.phone || "", email: data.email || "", tags: data.tags || "", notes: data.notes || "" })
        }
      })
      .catch(() => setCustomer(null))
      .finally(() => setLoading(false))
  }, [params.id])

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch(`/api/customers/${params.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      toast.success("Customer updated")
      setEditOpen(false)
      setCustomer({ ...customer!, ...form })
    } else {
      toast.error("Failed to update customer")
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this customer?")) return
    const res = await fetch(`/api/customers/${params.id}`, { method: "DELETE" })
    if (res.ok) {
      toast.success("Customer deleted")
      router.push("/customers")
    } else {
      toast.error("Failed to delete customer")
    }
  }

  if (loading) return <PageContainer><div className="text-center text-muted-foreground py-8">Loading...</div></PageContainer>
  if (!customer) return <PageContainer><div className="text-center text-muted-foreground py-8">Customer not found</div></PageContainer>

  return (
    <PageContainer>
      <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push("/customers")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h2 className="text-3xl font-bold tracking-tight">{customer.name}</h2>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {customer.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{customer.email}</span>}
            {customer.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{customer.phone}</span>}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditOpen(true)}>Edit</Button>
          <Button variant="destructive" onClick={handleDelete}>Delete</Button>
        </div>
      </div>

      {customer.tags && (
        <div className="flex flex-wrap gap-1">
          {customer.tags.split(",").map((tag) => (
            <Badge key={tag} variant="secondary">{tag.trim()}</Badge>
          ))}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Conversations</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customer._count.conversations}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customer._count.bookings}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Orders</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customer._count.orders}</div>
          </CardContent>
        </Card>
      </div>

      {customer.notes && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Notes</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-muted-foreground">{customer.notes}</p></CardContent>
        </Card>
      )}

      <Tabs defaultValue="bookings">
        <TabsList>
          <TabsTrigger value="bookings">Bookings ({customer.bookings.length})</TabsTrigger>
          <TabsTrigger value="orders">Orders ({customer.orders.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="bookings">
          {customer.bookings.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No bookings</p>
          ) : (
            <div className="space-y-2">
              {customer.bookings.map((b: BookingSummary) => (
                <Card key={b.id}>
                  <CardContent className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{b.service}</p>
                      <p className="text-sm text-muted-foreground">{formatDate(b.date)} at {b.time}</p>
                    </div>
                    <Badge variant={b.status === "confirmed" ? "success" : b.status === "cancelled" ? "destructive" : b.status === "completed" ? "default" : "warning"}>
                      {b.status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="orders">
          {customer.orders.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">No orders</p>
          ) : (
            <div className="space-y-2">
              {customer.orders.map((o: OrderSummary) => (
                <Card key={o.id}>
                  <CardContent className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium">{o.orderNumber}</p>
                      <p className="text-sm text-muted-foreground">{formatDate(o.createdAt)}</p>
                    </div>
                    <Badge variant={o.status === "delivered" ? "success" : o.status === "cancelled" ? "destructive" : o.status === "shipped" ? "default" : o.status === "processing" ? "warning" : "secondary"}>
                      {o.status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Customer</DialogTitle></DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="space-y-2"><Label>Tags</Label><Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} /></div>
            <div className="space-y-2"><Label>Notes</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            <Button type="submit" className="w-full">Save Changes</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
    </PageContainer>
  )
}
