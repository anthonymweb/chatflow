"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Package } from "lucide-react"
import { toast } from "sonner"
import { formatDate, formatCurrency } from "@/lib/utils"
import { PageContainer } from "@/components/layout/page-container"

interface Order {
  id: string
  orderNumber: string
  items: string
  amount: number
  status: string
  createdAt: string
  customer: { id: string; name: string }
}

interface Customer {
  id: string
  name: string
}

const statusVariant: Record<string, "success" | "warning" | "default" | "destructive" | "secondary"> = {
  delivered: "success",
  shipped: "default",
  processing: "warning",
  pending: "secondary",
  cancelled: "destructive",
}

const nextStatus: Record<string, string> = {
  pending: "processing",
  processing: "shipped",
  shipped: "delivered",
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ customerId: "", items: "", amount: "", status: "pending" })
  const load = useCallback(() => {
    setLoading(true)
    Promise.all([
      fetch(`/api/orders?search=${search}`).then((r) => r.json()),
      fetch("/api/customers").then((r) => r.json()),
    ])
      .then(([o, c]) => {
        if (Array.isArray(o)) setOrders(o)
        if (Array.isArray(c)) setCustomers(c)
      })
      .catch(() => { setOrders([]); setCustomers([]) })
      .finally(() => setLoading(false))
  }, [search])

  useEffect(() => { load() }, [load])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const items = form.items.split(",").map((i) => ({ name: i.trim() }))
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: form.customerId,
        items,
        amount: parseFloat(form.amount),
        status: form.status,
      }),
    })
    if (res.ok) {
      toast.success("Order created")
      setOpen(false)
      setForm({ customerId: "", items: "", amount: "", status: "pending" })
      load()
    } else {
      toast.error("Failed to create order")
    }
  }

  async function updateStatus(id: string, status: string) {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      toast.success("Order status updated")
      load()
    } else {
      toast.error("Failed to update order status")
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this order?")) return
    const res = await fetch(`/api/orders/${id}`, { method: "DELETE" })
    if (res.ok) {
      toast.success("Order deleted")
      load()
    } else {
      toast.error("Failed to delete order")
    }
  }

  return (
    <PageContainer>
      <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Orders</h2>
          <p className="text-sm text-muted-foreground mt-1">Track and manage customer orders</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Order
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Order</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label>Customer</Label>
                <Select value={form.customerId} onValueChange={(v) => setForm({ ...form, customerId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Items (comma-separated)</Label>
                <Input value={form.items} onChange={(e) => setForm({ ...form, items: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Amount (UGX)</Label>
                <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <Button type="submit" className="w-full">Create Order</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by order number or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">Loading...</CardContent>
        </Card>
      ) : orders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground font-medium">No orders found</p>
            <p className="text-sm text-muted-foreground mt-1">
              {search ? "Try a different search term" : "Create your first order to get started"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-medium">Order #</TableHead>
                  <TableHead className="font-medium">Customer</TableHead>
                  <TableHead className="font-medium">Items</TableHead>
                  <TableHead className="font-medium">Amount</TableHead>
                  <TableHead className="font-medium">Date</TableHead>
                  <TableHead className="font-medium">Status</TableHead>
                  <TableHead className="text-right font-medium">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const items = (() => {
                    try {
                      const parsed = JSON.parse(order.items)
                      return Array.isArray(parsed) ? parsed.map((i: { name: string }) => i.name).join(", ") : order.items
                    } catch {
                      return order.items
                    }
                  })()

                  const canAdvance = nextStatus[order.status]
                  return (
                    <TableRow key={order.id} className="hover:bg-muted/30">
                      <TableCell className="font-mono text-xs font-medium">{order.orderNumber}</TableCell>
                      <TableCell className="font-medium">{order.customer.name}</TableCell>
                      <TableCell className="max-w-[200px] truncate text-sm">{items}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(order.amount)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[order.status] || "secondary"} className="capitalize">
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {canAdvance && (
                            <Button
                              size="sm"
                              onClick={() => updateStatus(order.id, canAdvance)}
                            >
                              {canAdvance === "processing" ? "Accept" : canAdvance === "shipped" ? "Ship" : canAdvance === "delivered" ? "Deliver" : canAdvance}
                            </Button>
                          )}
                          <Select value={order.status} onValueChange={(v) => updateStatus(order.id, v)}>
                            <SelectTrigger className="w-28 h-8"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="shipped">Shipped</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button variant="destructive" size="sm" onClick={() => handleDelete(order.id)}>Delete</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
    </PageContainer>
  )
}
