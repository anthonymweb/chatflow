"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import { Building2, User, Shield, MessageCircle, CheckCircle2, XCircle, Loader2 } from "lucide-react"
import { PageContainer } from "@/components/layout/page-container"

export default function SettingsPage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    businessName: "",
    phoneNumber: "",
    email: "",
    industry: "",
    address: "",
  })

  useEffect(() => {
    fetch("/api/business")
      .then((r) => r.json())
      .then((data) => {
        if (data) {
          setForm({
            businessName: data.businessName || "",
            phoneNumber: data.phoneNumber || "",
            email: data.email || "",
            industry: data.industry || "",
            address: data.address || "",
          })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const res = await fetch("/api/business", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    setSaving(false)
    if (res.ok) {
      toast.success("Business profile updated")
    } else {
      toast.error("Failed to update profile")
    }
  }

function WhatsAppConnect() {
  const [waLoading, setWaLoading] = useState(true)
  const [connecting, setConnecting] = useState(false)
  const [account, setAccount] = useState<{ phoneNumber?: string; displayName?: string; status: string } | null>(null)
  const [form, setForm] = useState({ phoneNumber: "", displayName: "" })

  useEffect(() => {
    fetch("/api/whatsapp")
      .then((r) => r.json())
      .then((data) => {
        if (data && data.status !== "disconnected") {
          setAccount(data)
          setForm({ phoneNumber: data.phoneNumber || "", displayName: data.displayName || "" })
        }
      })
      .catch(() => {})
      .finally(() => setWaLoading(false))
  }, [])

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault()
    setConnecting(true)
    const res = await fetch("/api/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    setConnecting(false)
    if (res.ok) {
      const data = await res.json()
      setAccount(data)
      toast.success("WhatsApp account connected")
    } else {
      toast.error("Failed to connect WhatsApp account")
    }
  }

  async function handleDisconnect() {
    if (!confirm("Disconnect your WhatsApp account?")) return
    const res = await fetch("/api/whatsapp/disconnect", { method: "POST" })
    if (res.ok) {
      setAccount(null)
      setForm({ phoneNumber: "", displayName: "" })
      toast.success("WhatsApp account disconnected")
    } else {
      toast.error("Failed to disconnect")
    }
  }

  if (waLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">WhatsApp Connection</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading...
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">WhatsApp Connection</CardTitle>
          </div>
          {account && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 dark:bg-green-950 dark:text-green-400 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              Connected
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {account ? (
          <div className="space-y-4">
            <div className="rounded-lg border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Phone Number</span>
                <span className="text-sm font-medium">{account.phoneNumber}</span>
              </div>
              {account.displayName && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Display Name</span>
                  <span className="text-sm font-medium">{account.displayName}</span>
                </div>
              )}
            </div>
            <Button variant="destructive" size="sm" onClick={handleDisconnect}>
              <XCircle className="h-4 w-4 mr-1.5" />
              Disconnect
            </Button>
          </div>
        ) : (
          <form onSubmit={handleConnect} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="wa-phone">WhatsApp Business Phone Number</Label>
              <Input
                id="wa-phone"
                placeholder="+256 700 000 000"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wa-name">Display Name (optional)</Label>
              <Input
                id="wa-name"
                placeholder="My Business"
                value={form.displayName}
                onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              />
            </div>
            <Button type="submit" disabled={connecting}>
              {connecting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Connecting...
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> Connect WhatsApp
                </span>
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  )
}

  if (loading) return <PageContainer><div className="text-center text-muted-foreground py-8">Loading...</div></PageContainer>

  return (
    <PageContainer>
      <div className="max-w-2xl space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground mt-1">Manage your business profile and account</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Business Profile</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Business Name</Label>
              <Input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Industry</Label>
              <Input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Retail, Healthcare" />
            </div>
            <div className="space-y-2">
              <Label>Address</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Account</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Name</span>
            <span className="text-sm font-medium">{session?.user?.name}</span>
          </div>
          <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Email</span>
            <span className="text-sm font-medium">{session?.user?.email}</span>
          </div>
          <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Role</span>
            <span className="text-sm font-medium capitalize flex items-center gap-1">
              <Shield className="h-3.5 w-3.5 text-primary" />
              {session?.user?.role || "user"}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* WhatsApp Connection */}
      <WhatsAppConnect />
    </div>
    </PageContainer>
  )
}
