import { Card, CardContent } from "@/components/ui/card"

interface RuleItem {
  icon: React.ComponentType<{ className?: string }>
  title: string
  text: string
}

interface PolicyRulesCardProps {
  rules: RuleItem[]
}

export function PolicyRulesCard({ rules }: PolicyRulesCardProps) {
  return (
    <div className="space-y-3">
      {rules.map((rule) => (
        <Card key={rule.title} className="border-zinc-200 bg-white transition hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/80 dark:hover:border-zinc-700">
          <CardContent className="flex gap-4 p-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-zinc-100 dark:bg-zinc-800">
              <rule.icon className="size-6 text-blue-500 dark:text-blue-300" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{rule.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-500">{rule.text}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
