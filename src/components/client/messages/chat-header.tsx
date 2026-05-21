import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Info, Phone, Video } from "lucide-react"

interface ChatHeaderProps {
  username: string
  status?: string
}

export function ChatHeader({ username, status = "Đang hoạt động" }: ChatHeaderProps) {
  return (
    <header className="flex items-center gap-3 border-b border-zinc-800 bg-zinc-950 px-4 py-3">
      <Avatar className="size-10 bg-zinc-800 text-zinc-200">
        <AvatarFallback>{username.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      <div>
        <p className="text-sm font-semibold text-zinc-100">{username}</p>
        <p className="text-xs text-zinc-400">{status}</p>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          className="grid size-9 place-items-center rounded-lg border border-zinc-700 text-zinc-300 transition hover:bg-zinc-800"
        >
          <Phone className="size-4" />
        </button>
        <button
          type="button"
          className="grid size-9 place-items-center rounded-lg border border-zinc-700 text-zinc-300 transition hover:bg-zinc-800"
        >
          <Video className="size-4" />
        </button>
        <button
          type="button"
          className="grid size-9 place-items-center rounded-lg border border-zinc-700 text-zinc-300 transition hover:bg-zinc-800"
        >
          <Info className="size-4" />
        </button>
      </div>
    </header>
  )
}
