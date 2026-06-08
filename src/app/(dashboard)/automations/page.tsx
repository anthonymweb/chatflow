"use client"

import { useCallback, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Plus, Bot, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { PageContainer } from "@/components/layout/page-container"

interface Rule {
  id: string
  keyword: string
  response: string
  active: boolean
  createdAt: string
}

export default function AutomationsPage() {
  const [rules, setRules] = useState<Rule[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ keyword: "", response: "" })

  const load = useCallback(() => {
    setLoading(true)
    fetch("/api/automations")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setRules(data)
      })
      .catch(() => setRules([]))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      toast.success("Rule created")
      setOpen(false)
      setForm({ keyword: "", response: "" })
      load()
    } else {
      toast.error("Failed to create rule")
    }
  }

  async function toggleRule(rule: Rule) {
    const res = await fetch(`/api/automations/${rule.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ keyword: rule.keyword, response: rule.response, active: !rule.active }),
    })
    if (res.ok) {
      toast.success(`Rule ${rule.active ? "disabled" : "enabled"}`)
      load()
    } else {
      toast.error("Failed to toggle rule")
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this rule?")) return
    const res = await fetch(`/api/automations/${id}`, { method: "DELETE" })
    if (res.ok) {
      toast.success("Rule deleted")
      load()
    } else {
      toast.error("Failed to delete rule")
    }
  }

  return (
    <PageContainer>
      <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Auto Reply Rules</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Rule
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Auto Reply Rule</DialogTitle></DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label>Keyword</Label>
                <Input
                  value={form.keyword}
                  onChange={(e) => setForm({ ...form, keyword: e.target.value })}
                  placeholder="e.g. Price"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Auto Reply Response</Label>
                <textarea
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
                  value={form.response}
                  onChange={(e) => setForm({ ...form, response: e.target.value })}
                  placeholder="Type the auto-reply message..."
                  required
                />
              </div>
              <Button type="submit" className="w-full">Create Rule</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center text-muted-foreground py-8">Loading...</div>
      ) : rules.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Bot className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No auto-reply rules yet</p>
            <p className="text-sm text-muted-foreground">Create rules to automatically respond to customer messages</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {rules.map((rule) => (
            <Card key={rule.id}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-3">
                  <Bot className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-base">{rule.keyword}</CardTitle>
                  </div>
                  <Badge variant={rule.active ? "success" : "secondary"}>
                    {rule.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={rule.active} onCheckedChange={() => toggleRule(rule)} />
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(rule.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg bg-muted p-3">
                  <p className="text-sm whitespace-pre-wrap">{rule.response}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
    </PageContainer>
  )
}
