import type { ReactNode } from "react"

export type SidebarItem = {
  icon: ReactNode
  label: string
  active?: boolean
  badge?: string
}
