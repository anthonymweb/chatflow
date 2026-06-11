"use client"

import React, { useState } from "react"
import { useSession } from "next-auth/react"
import { Sidebar } from "./sidebar"
import { Navbar } from "./navbar"

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { data: session } = useSession()

  const user = {
    name: session?.user?.name,
    email: session?.user?.email,
    role: session?.user?.role || "owner",
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        role={user.role}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar user={user} onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 bg-background overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
