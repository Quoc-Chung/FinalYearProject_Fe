import type { ReactNode } from "react"
import { useNavigate } from "react-router-dom"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"

type HelpSupportShellProps = {
  children: ReactNode
  activeHelpLabel: string
}

export function HelpSupportShell({ children, activeHelpLabel }: HelpSupportShellProps) {
  const navigate = useNavigate()
  const discoverItemsFlat = discoverItems.map((item) => ({ ...item, active: false }))
  const helpItemsActive = helpItems.map((item) => ({
    ...item,
    active: item.label === activeHelpLabel,
  }))

  const paths: Record<"home" | "hot" | "newest" | "search", string> = {
    home: "/",
    hot: "/hot",
    newest: "/newest",
    search: "/filter",
  }

  const goHomeWithView = (view: "home" | "hot" | "newest" | "search") => {
    navigate(paths[view])
  }

  return (
    <main className="mx-auto flex w-full max-w-345 gap-1 px-4 py-4">
      <LeftSidebar
        onNavigateHome={() => goHomeWithView("home")}
      />
      <div className="min-w-0 flex-1">{children}</div>
    </main>
  )
}