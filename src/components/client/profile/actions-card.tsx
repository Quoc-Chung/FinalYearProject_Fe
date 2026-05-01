import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Save } from "lucide-react"

interface ActionsCardProps {
  savedMessage: string
  onSave: () => void
}

export function ActionsCard({ savedMessage, onSave }: ActionsCardProps) {
  return (
    <Card className="border-zinc-800 bg-zinc-900/70 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-100">Hành động</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button
          type="button"
          onClick={onSave}
          className="w-full bg-zinc-100 text-zinc-900 hover:bg-zinc-200"
        >
          <Save className="mr-1 size-4" />
          Lưu cài đặt
        </Button>
        {savedMessage ? (
          <p className="rounded-lg border border-zinc-700 bg-zinc-950/70 px-3 py-2 text-xs text-zinc-300">
            {savedMessage}
          </p>
        ) : null}
      </CardContent>
    </Card>
  )
}
