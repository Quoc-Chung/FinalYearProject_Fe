import { Checkbox } from "@/components/ui/checkbox"
import { Bell, Shield, Smartphone } from "lucide-react"

interface SettingCheckProps {
  checked: boolean
  onCheckedChange: (checked: boolean | "indeterminate") => void
  label: string
  icon: React.ComponentType<{ className?: string }>
}

export function SettingCheck({
  checked,
  onCheckedChange,
  label,
  icon: Icon,
}: SettingCheckProps) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-300">
      <Checkbox checked={checked} onCheckedChange={onCheckedChange} />
      <Icon className="size-4 text-zinc-500" />
      <span>{label}</span>
    </label>
  )
}
