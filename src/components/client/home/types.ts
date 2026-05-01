import type { ElementType } from "react"

export type SidebarItem = {
  icon: ElementType
  label: string
  active?: boolean
  badge?: string
}
