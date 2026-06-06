import type { LucideIcon } from "lucide-react"

type AdminStatCardProps = {
  title: string
  value: string | number
  icon: LucideIcon
  trend?: {
    value: string
    positive: boolean
  }
  color: "emerald" | "blue" | "amber" | "red"
}

const colorStyles = {
  emerald: {
    bg: "bg-black/5 dark:bg-white/10",
    text: "text-black dark:text-white",
    icon: "bg-black/10 dark:bg-white/10",
  },
  blue: {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    icon: "bg-blue-500/20",
  },
  amber: {
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    icon: "bg-amber-500/20",
  },
  red: {
    bg: "bg-red-500/10",
    text: "text-red-400",
    icon: "bg-red-500/20",
  },
}

export function AdminStatCard({ title, value, icon: Icon, trend, color }: AdminStatCardProps) {
  const styles = colorStyles[color]

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">{title}</p>
          <p className="mt-2 text-3xl font-bold text-zinc-900 dark:text-zinc-100">{value}</p>
          {trend && (
            <p className={`mt-1 text-xs font-medium ${trend.positive ? "text-black dark:text-white" : "text-red-600 dark:text-red-400"}`}>
              {trend.positive ? "+" : "-"}{trend.value}
            </p>
          )}
        </div>
        <div className={`rounded-lg ${styles.icon} p-3`}>
          <Icon className={`size-6 ${styles.text}`} />
        </div>
      </div>
    </div>
  )
}
