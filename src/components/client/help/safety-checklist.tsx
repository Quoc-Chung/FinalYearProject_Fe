import { Card, CardContent } from "@/components/ui/card"

interface SafetyChecklistProps {
  tips: string[]
}

export function SafetyChecklist({ tips }: SafetyChecklistProps) {
  return (
    <Card className="border-zinc-800 bg-zinc-950/60">
      <CardContent className="p-5">
        <h2 className="mb-3 text-base font-semibold text-zinc-100">Checklist an toàn</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {tips.map((tip) => (
            <li
              key={tip}
              className="flex items-start gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-sm text-zinc-300"
            >
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-emerald-400" />
              {tip}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
