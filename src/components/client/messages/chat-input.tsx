import { Button } from "@/components/ui/button"
import { SendHorizonal, Smile } from "lucide-react"

interface ChatInputProps {
  draft: string
  onDraftChange: (draft: string) => void
  onSend: () => void
  onToggleEmoji: () => void
  canSend: boolean
}

export function ChatInput({ draft, onDraftChange, onSend, onToggleEmoji, canSend }: ChatInputProps) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onToggleEmoji}
        className="grid size-10 place-items-center rounded-full border border-zinc-700 text-zinc-300 transition hover:bg-zinc-800"
      >
        <Smile className="size-5" />
      </button>
      <input
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            onSend()
          }
        }}
        placeholder="Nhập tin nhắn..."
        className="h-10 flex-1 rounded-full border border-zinc-700 bg-zinc-900 px-4 text-sm text-zinc-100 outline-none transition focus:border-zinc-400 focus:bg-zinc-950"
      />
      <Button
        type="button"
        onClick={onSend}
        disabled={!canSend}
        className="size-10 rounded-full bg-zinc-100 p-0 text-zinc-900 hover:bg-zinc-300 disabled:bg-zinc-700 disabled:text-zinc-400"
      >
        <SendHorizonal className="size-4" />
      </Button>
    </div>
  )
}
