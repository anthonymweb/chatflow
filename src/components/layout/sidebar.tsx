"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  Calendar,
  Package,
  Bot,
  Settings,
  CreditCard,
  Shield,
  ChevronLeft,
  X,
} from "lucide-react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"

const ownerLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inbox", label: "Inbox", icon: MessageSquare },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/bookings", label: "Bookings", icon: Calendar },
  { href: "/orders", label: "Orders", icon: Package },
  { href: "/automations", label: "Automations", icon: Bot },
  { href: "/subscription", label: "Subscription", icon: CreditCard },
  { href: "/settings", label: "Settings", icon: Settings },
]

const staffLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inbox", label: "Inbox", icon: MessageSquare },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/bookings", label: "Bookings", icon: Calendar },
  { href: "/orders", label: "Orders", icon: Package },
]

const adminLinks = [
  { href: "/admin", label: "Admin Panel", icon: Shield },
]

interface SidebarProps {
  role?: string
  mobileOpen?: boolean
  onMobileClose?: () => void
}

export function Sidebar({ role = "owner", mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [waConnected, setWaConnected] = useState(false)
  const [waLoading, setWaLoading] = useState(true)

  useEffect(() => {
    fetch("/api/whatsapp")
      .then((r) => r.json())
      .then((data) => setWaConnected(data?.status === "connected"))
      .catch(() => {})
      .finally(() => setWaLoading(false))
  }, [])

  let links = role === "admin" ? adminLinks : role === "staff" ? staffLinks : ownerLinks

  if (role === "admin") {
    links = [...adminLinks, ...ownerLinks]
  }

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard"
    return pathname.startsWith(href + "/") || pathname === href
  }

  const sidebarContent = (
    <aside
      className={cn(
        "border-r bg-card transition-all duration-300 flex flex-col h-full",
        collapsed ? "w-16" : "w-64",
        "hidden md:flex"
      )}
    >
      <div className={cn(
        "flex items-center border-b shrink-0",
        collapsed ? "justify-center p-3" : "gap-2 p-4"
      )}>
        {!collapsed && (
          <div className="flex items-center gap-2 flex-1">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg">ChatFlow</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className={cn("h-8 w-8")}
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
        </Button>
      </div>

      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon
          const active = isActive(link.href)
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onMobileClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 relative",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                collapsed && "justify-center px-2"
              )}
              title={collapsed ? link.label : undefined}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-full" />
              )}
              <Icon className={cn("h-5 w-5 shrink-0", active && "text-primary")} />
              {!collapsed && <span>{link.label}</span>}
            </Link>
          )
        })}
      </nav>

      {!collapsed && (
        <div className="p-4 border-t shrink-0 space-y-2">
          <Link
            href="/settings"
            className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/50 hover:bg-accent transition-colors"
          >
            <div className="relative">
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
              <span className={cn(
                "absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-card",
                waConnected ? "bg-green-500" : "bg-muted-foreground"
              )} />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-medium">WhatsApp</span>
              <span className="text-[10px] text-muted-foreground">
                {waLoading ? "Checking..." : waConnected ? "Connected" : "Not connected"}
              </span>
            </div>
          </Link>
        </div>
      )}
    </aside>
  )

  return (
    <>
      {sidebarContent}

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onMobileClose} />
          <aside className="fixed left-0 top-0 bottom-0 w-72 bg-card border-r z-50 flex flex-col shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-bold text-lg">ChatFlow</span>
              </div>
              <Button variant="ghost" size="icon" onClick={onMobileClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
              {links.map((link) => {
                const Icon = link.icon
                const active = isActive(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onMobileClose}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    <Icon className={cn("h-5 w-5 shrink-0", active && "text-primary")} />
                    <span>{link.label}</span>
                  </Link>
                )
              })}
            </nav>
          </aside>
        </div>
      )}
    </>
  )
}
