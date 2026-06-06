import { ArrowLeft } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"

interface HelpHeaderProps {
  title: string
  description?: string
  badge?: {
    icon: React.ReactNode
    label: string
    className?: string
  }
}

export function HelpHeader({ title, description, badge }: HelpHeaderProps) {
  const navigate = useNavigate()

  return (
    <>
      <Button
        variant="ghost"
        className="-ml-2 rounded-full text-zinc-600 hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        onClick={() => navigate(-1)}
      >
        <ArrowLeft className="mr-1 size-4" />
        Quay lại
      </Button>

      {badge && (
        <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${badge.className}`}>
          {badge.icon}
          {badge.label}
        </div>
      )}
      
      <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h1>
      {description && (
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {description}
        </p>
      )}
    </>
  )
}
