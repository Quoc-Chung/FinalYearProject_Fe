import { Card, CardContent } from "@/components/ui/card"
interface HelpGuideCardProps {
  title: string
  icon: React.ComponentType<{ className?: string }>
  iconColor: string
  steps: {
    title: string
    body: string
  }[]
}

export function HelpGuideCard({ title, icon: Icon, iconColor, steps }: HelpGuideCardProps) {
  return (
    <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/80">
      <CardContent className="p-4">
        <div className={`mb-3 flex items-center gap-2 ${iconColor}`}>
          <Icon className="size-5" />
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{title}</h2>
        </div>
        <ul className="space-y-4">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${iconColor.replace("text-", "bg-").replace("-300", "-500/15").replace("-400", "-500/15").replace("-500", "-500/15")} ${iconColor}`}>
                {i + 1}
              </span>
              <div>
                <p className="font-medium text-zinc-900 dark:text-zinc-100">{step.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-500">{step.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
