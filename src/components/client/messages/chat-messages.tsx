import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useEffect, useRef } from "react"

type ChatMessage = {
  id: number
  sender: "me" | "them"
  content?: string
  images?: string[]
  time: string
  senderName?: string
  senderAvatar?: string
  messageType?: string
}

interface ChatMessagesProps {
  messages: ChatMessage[]
  isRecording: boolean
  typingUsers?: string[]
  scrollContainerRef: React.RefObject<HTMLDivElement>
}

export function ChatMessages({ messages, isRecording, typingUsers = [], scrollContainerRef }: ChatMessagesProps) {
  useEffect(() => {
    const container = scrollContainerRef.current
  
    if (!container) return
  
    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    })
  }, [messages])

  return (
    <div className="flex flex-col justify-start py-4">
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
          const hasImages = imageCount > 0
          const initials = message.senderName
            ? message.senderName.split(" ").map((w) => w[0]).slice(-2).join("").toUpperCase()
            : "?"

          return (
            <div key={message.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <div className={`flex max-w-[78%] items-end gap-2 ${isMe ? "flex-row-reverse" : ""}`}>
                {!isMe && (
                  <Avatar className="size-7 shrink-0">
                    <AvatarImage src={message.senderAvatar} />
                    <AvatarFallback className="bg-zinc-700 text-[10px] font-semibold text-zinc-200">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                )}

                <div className="flex flex-col gap-2">
                  {/* ✅ Chỉ render text bubble khi có text */}
                  {hasText && (
                    <div className={[
                      "rounded-2xl px-4 py-2.5 text-sm leading-6",
                      isMe
                        ? "rounded-br-md bg-zinc-100 text-zinc-900"
                        : "rounded-bl-md border border-zinc-700 bg-zinc-800 text-zinc-100",
                    ].join(" ")}>
                      <p>{message.content}</p>
                    </div>
                  )}

                  {/* ✅ Chỉ render image khi có ảnh */}
                  {hasImages && (
                    <div className={[
                      "overflow-hidden rounded-2xl p-1",
                      isMe
                        ? "rounded-br-md border border-zinc-300 bg-zinc-100"
                        : "rounded-bl-md border border-zinc-700 bg-zinc-800",
                    ].join(" ")}>
                      <div className={`grid gap-1 ${imageCount === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
                        {message.images?.map((imageUrl, index) => (
                          <img
                            key={index}
                            src={imageUrl}
                            alt="Ảnh"
                            onError={(e) => {
                              // Debug URL bị lỗi
                              console.error("Image load error:", imageUrl)
                              e.currentTarget.style.display = "none"
                            }}
                            className={[
                              "rounded-md object-cover cursor-pointer hover:opacity-90 transition-opacity",
                              imageCount === 1 ? "h-48 w-full" : "h-24 w-full",
                              imageCount === 3 && index === 0 ? "col-span-2 h-36" : "",
                            ].join(" ")}
                            onClick={() => window.open(imageUrl, "_blank")}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {!hasText && !hasImages && (
                    <div className={[
                      "rounded-2xl px-4 py-2.5 text-sm leading-6 text-zinc-400 italic",
                      isMe
                        ? "rounded-br-md bg-zinc-100"
                        : "rounded-bl-md border border-zinc-700 bg-zinc-800",
                    ].join(" ")}>
                      <p>Tin nhắn không hỗ trợ</p>
                    </div>
                  )}
                </div>
              </div>
              <p className={`mt-1 text-[11px] text-zinc-500 ${isMe ? "pr-1" : "pl-9"}`}>
                {message.time}
              </p>
            </div>
          )
        })}

        {(isRecording || typingUsers.length > 0) && (
          <div className="flex items-center gap-2">
            <Avatar className="size-7">
              <AvatarFallback className="bg-zinc-700 text-[10px] text-zinc-200">...</AvatarFallback>
            </Avatar>
            <div className="rounded-2xl rounded-bl-md border border-zinc-700 bg-zinc-800 px-4 py-2.5">
              <div className="flex items-center gap-1">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="size-1.5 animate-bounce rounded-full bg-zinc-400"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}