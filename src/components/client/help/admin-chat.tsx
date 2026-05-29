import { MessageCircle, Send } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface ChatItem {
  id: number
  sender: "me" | "admin"
  content: string
  time: string
}

interface AdminChatProps {
  messages: ChatItem[]
  inputValue: string
  onInputChange: (value: string) => void
  onSend: () => void
}

export function AdminChat({ messages, inputValue, onInputChange, onSend }: AdminChatProps) {
  return (
    <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/80">
      <CardContent className="space-y-3 p-5">
        <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-200">
          <MessageCircle className="size-4 text-sky-500 dark:text-sky-300" />
          <h2 className="text-base font-semibold">Nhắn tin với admin</h2>
        </div>
        <div className="h-[340px] space-y-2 overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
          {messages.map((message) => (
            <div
              key={message.id}
              className={message.sender === "me" ? "flex justify-end" : "flex justify-start"}
            >
              <div
                className={[
                  "max-w-[85%] rounded-2xl px-3 py-2 text-sm",
                  message.sender === "me"
                    ? "rounded-br-md bg-emerald-600 text-white"
                    : "rounded-bl-md border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100",
                ].join(" ")}
              >
                <p>{message.content}</p>
                <p className="mt-1 text-[10px] text-zinc-500 dark:text-zinc-500">
                  {message.time}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                onSend()
              }
            }}
            placeholder="Nhập nội dung cần admin hỗ trợ..."
            className="h-10 border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <Button
            type="button"
            onClick={onSend}
            className="h-10 bg-emerald-600 px-3 text-white hover:bg-emerald-500 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Send className="size-4" />
          </Button>
        </div>
        <p className="text-xs text-zinc-600 dark:text-zinc-500">
          Khung chat demo UI, có thể nối realtime/chat API ở bước tiếp theo.
        </p>
      </CardContent>
    </Card>
  )
}
