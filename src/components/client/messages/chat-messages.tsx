import { Avatar, AvatarFallback } from "@/components/ui/avatar"

type ChatMessage = {
  id: number
  sender: "me" | "them"
  content?: string
  images?: string[]
  time: string
}

interface ChatMessagesProps {
  messages: ChatMessage[]
  isRecording: boolean
}

export function ChatMessages({ messages, isRecording }: ChatMessagesProps) {
  return (
    <div className="flex min-h-full flex-col justify-end">
      <div className="mb-4 flex items-center gap-3 text-zinc-500">
        <div className="h-px flex-1 bg-zinc-700" />
        <span className="rounded-full bg-zinc-800 px-3 py-1 text-[11px] font-medium">Hôm nay</span>
        <div className="h-px flex-1 bg-zinc-700" />
      </div>

      <div className="space-y-4">
        {messages.map((message) => {
          const isMe = message.sender === "me"
          const hasText = Boolean(message.content?.trim())
          const imageCount = message.images?.length ?? 0

          return (
            <div key={message.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <div className={`flex max-w-[78%] items-end gap-2 ${isMe ? "flex-row-reverse" : ""}`}>
                {!isMe ? (
                  <Avatar className="size-7 bg-zinc-700 text-[10px] font-semibold text-zinc-200">
                    <AvatarFallback>MH</AvatarFallback>
                  </Avatar>
                ) : null}
                <div className="flex flex-col gap-2">
                  {hasText ? (
                    <div
                      className={[
                        "rounded-2xl px-4 py-2.5 text-sm leading-6",
                        isMe
                          ? "rounded-br-md bg-zinc-100 text-zinc-900"
                          : "rounded-bl-md border border-zinc-700 bg-zinc-800 text-zinc-100",
                      ].join(" ")}
                    >
                      <p>{message.content}</p>
                    </div>
                  ) : null}

                  {imageCount > 0 ? (
                    <div
                      className={[
                        "overflow-hidden rounded-2xl p-1",
                        isMe
                          ? "rounded-br-md border border-zinc-300 bg-zinc-100"
                          : "rounded-bl-md border border-zinc-700 bg-zinc-800",
                      ].join(" ")}
                    >
                      <div className="grid grid-cols-2 gap-1">
                        {message.images?.map((imageUrl, index) => (
                          <img
                            key={imageUrl}
                            src={imageUrl}
                            alt="Ảnh trong cuộc trò chuyện"
                            className={[
                              "h-24 w-full rounded-md object-cover",
                              imageCount === 1 ? "col-span-2" : "",
                              imageCount === 3 && index === 0 ? "col-span-2" : "",
                            ].join(" ")}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
              <p className={`mt-1 text-[11px] text-zinc-500 ${isMe ? "pr-1" : "pl-9"}`}>{message.time}</p>
            </div>
          )
        })}

        {isRecording ? (
          <div className="flex items-center gap-2">
            <Avatar className="size-7 bg-zinc-700 text-[10px] font-semibold text-zinc-200">
              <AvatarFallback>MH</AvatarFallback>
            </Avatar>
            <div className="rounded-2xl rounded-bl-md border border-zinc-700 bg-zinc-800 px-4 py-2.5">
              <p className="text-xs text-zinc-400">Đang nghe ghi âm...</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
