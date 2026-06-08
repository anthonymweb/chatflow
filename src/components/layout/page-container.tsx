import React from "react"
import { cn } from "@/lib/utils"

export function PageContainer({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("p-4 md:p-6 h-full overflow-y-auto", className)}>
      {children}
    </div>
  )
}
