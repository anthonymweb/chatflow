"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, CalendarDays } from "lucide-react"
import { toast } from "sonner"
import { formatDate } from "@/lib/utils"
import { PageContainer } from "@/components/layout/page-container"

interface Booking {
  id: string
  service: string
  date: string
  time: string
  status: string
  notes: string | null
  customer: { id: string; name: string; phone: string | null }
}

interface Customer {
  id: string
  name: string
}

const statusVariant: Record<string, "success" | "warning" | "default" | "destructive"> = {
  confirmed: "success",
  pending: "warning",
  completed: "default",
  cancelled: "destructive",
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editBooking, setEditBooking] = useState<Booking | null>(null)
  const [form, setForm] = useState({ customerId: "", service: "", date: "", time: "", status: "pending", notes: "" })
  const [editForm, setEditForm] = useState({ service: "", date: "", time: "", status: "", notes: "", customerId: "" })

  function load() {
    setLoading(true)
    Promise.all([
      fetch("/api/bookings").then((r) => r.json()),
      fetch("/api/customers").then((r) => r.json()),
    ])
      .then(([b, c]) => {
        if (Array.isArray(b)) setBookings(b)
        if (Array.isArray(c)) setCustomers(c)
      })
      .catch(() => { setBookings([]); setCustomers([]) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      toast.success("Booking created")
      setOpen(false)
      setForm({ customerId: "", service: "", date: "", time: "", status: "pending", notes: "" })
      load()
    } else {
      toast.error("Failed to create booking")
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!editBooking) return
    const res = await fetch(`/api/bookings/${editBooking.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    })
    if (res.ok) {
      toast.success("Booking updated")
      setEditOpen(false)
      load()
    } else {
      toast.error("Failed to update booking")
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this booking?")) return
    const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" })
    if (res.ok) {
      toast.success("Booking deleted")
      load()
    } else {
      toast.error("Failed to delete booking")
    }
  }

  function openEdit(booking: Booking) {
    setEditBooking(booking)
    setEditForm({
      service: booking.service,
      date: booking.date.split("T")[0],
      time: booking.time,
      status: booking.status,
      notes: booking.notes || "",
      customerId: booking.customer.id,
    })
    setEditOpen(true)
  }

  return (
    <PageContainer>
      <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Bookings</h2>
          <p className="text-sm text-muted-foreground mt-1">Manage appointments and services</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              New Booking
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Booking</DialogTitle></DialogHeader>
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
              <div className="space-y-2"><Label>Service</Label><Input value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
                <div className="space-y-2"><Label>Time</Label><Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required /></div>
              </div>
              <div className="space-y-2"><Label>Notes</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
              <Button type="submit" className="w-full">Create Booking</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">Loading...</CardContent>
        </Card>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CalendarDays className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground font-medium">No bookings found</p>
            <p className="text-sm text-muted-foreground mt-1">Create your first booking to get started</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-medium">Customer</TableHead>
                  <TableHead className="font-medium">Service</TableHead>
                  <TableHead className="font-medium">Date</TableHead>
                  <TableHead className="font-medium">Time</TableHead>
                  <TableHead className="font-medium">Status</TableHead>
                  <TableHead className="text-right font-medium">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id} className="hover:bg-muted/30">
                    <TableCell className="font-medium">{booking.customer.name}</TableCell>
                    <TableCell>{booking.service}</TableCell>
                    <TableCell>{formatDate(booking.date)}</TableCell>
                    <TableCell>{booking.time}</TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[booking.status] || "secondary"} className="capitalize">
                        {booking.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openEdit(booking)}>Edit</Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(booking.id)}>Delete</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Booking</DialogTitle></DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2"><Label>Service</Label><Input value={editForm.service} onChange={(e) => setEditForm({ ...editForm, service: e.target.value })} required /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Date</Label><Input type="date" value={editForm.date} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} required /></div>
              <div className="space-y-2"><Label>Time</Label><Input type="time" value={editForm.time} onChange={(e) => setEditForm({ ...editForm, time: e.target.value })} required /></div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>Notes</Label><Input value={editForm.notes} onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })} /></div>
            <Button type="submit" className="w-full">Update Booking</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
    </PageContainer>
  )
}
