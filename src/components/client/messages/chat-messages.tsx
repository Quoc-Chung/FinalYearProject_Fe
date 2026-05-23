import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useEffect, useRef } from "react"

type ChatMessage = {
  id: number
  sender: "me" | "them"
  content?: string
  images?: string[]
  videos?: string[]
  time: string
  senderName?: string
  senderAvatar?: string
  messageType?: string
  isUploading?: boolean
}

interface ChatMessagesProps {
  messages: ChatMessage[]
  typingUsers?: string[]
  scrollContainerRef: React.RefObject<HTMLDivElement>
}

export function ChatMessages({ messages, typingUsers = [], scrollContainerRef }: ChatMessagesProps) {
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
          const videoCount = message.videos?.length ?? 0
          const hasVideos = videoCount > 0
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
                  
                   {(hasImages || hasVideos) && (
  <div className={[
    "overflow-hidden rounded-2xl p-1",
    isMe
      ? "rounded-br-md border border-zinc-300 bg-zinc-100"
      : "rounded-bl-md border border-zinc-700 bg-zinc-800",
  ].join(" ")}>
    {(() => {
      // Gom tất cả media vào 1 mảng
      type MediaItem =
        | { kind: "image"; url: string }
        | { kind: "video"; url: string }

      const allMedia: MediaItem[] = [
        ...(message.images?.map((url) => ({ kind: "image" as const, url })) ?? []),
        ...(message.videos?.map((url) => ({ kind: "video" as const, url })) ?? []),
      ]
      const total = allMedia.length

      return (
        <div className={[
          "grid gap-0.5",
          total === 1 ? "grid-cols-1" : "grid-cols-2",
        ].join(" ")}>
          {allMedia.map((media, index) => {
            const isFullWidth = total === 1 || (total === 3 && index === 0)
            const sizeClass = [
              isFullWidth ? "col-span-2" : "",
              total === 1 ? "h-48 w-65 max-w-full" : "",
              total === 2 ? "h-44 w-full" : "",
              total === 3 && index === 0 ? "h-48 w-full" : "",
              total === 3 && index !== 0 ? "h-40 w-full" : "",
              total >= 4 ? "h-36 w-full" : "",
            ].join(" ")

            if (message.isUploading) {
              return (
                <div
                  key={index}
                  className={`relative overflow-hidden rounded-md bg-zinc-700 ${sizeClass}`}
                >
                  <div className="h-full w-full animate-pulse" />
                  <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                  {media.kind === "video" && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex size-10 items-center justify-center rounded-full bg-black/40">
                        <svg className="size-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                    </div>
                  )}
                </div>
              )
            }

            return media.kind === "image" ? (
              <img
                key={index}
                src={media.url}
                alt="Ảnh"
                className={`rounded-md object-cover cursor-pointer hover:opacity-90 transition-opacity ${sizeClass}`}
                onClick={() => window.open(media.url, "_blank")}
              />
            ) : (
              <video
                key={index}
                src={media.url}
                controls
                preload="metadata"
                className={`rounded-md object-cover ${sizeClass}`}
              />
            )
          })}
        </div>
      )
    })()}
  </div>
)}


                  {!hasText && !hasImages && !hasVideos && (
                    <div className={[
                      "rounded-2xl px-4 py-2.5 text-sm italic leading-6 text-zinc-400",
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

        {(typingUsers.length > 0) && (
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