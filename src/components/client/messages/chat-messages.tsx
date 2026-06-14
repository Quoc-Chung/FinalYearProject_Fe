import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Dialog, DialogContent } from "../../ui/dialog"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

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

type LightboxItem = { type: "image" | "video"; url: string }
function ChatLightbox({
  open,
  onOpenChange,
  items,
  initialIndex,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  items: LightboxItem[]
  initialIndex: number
}) {
  const [current, setCurrent] = useState(initialIndex)

  useEffect(() => {
    if (open) setCurrent(initialIndex)
  }, [open, initialIndex])

  const prev = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrent((i) => (i - 1 + items.length) % items.length)
  }, [items.length])

  const next = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrent((i) => (i + 1) % items.length)
  }, [items.length])

  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setCurrent((i) => (i - 1 + items.length) % items.length)
      if (e.key === "ArrowRight") setCurrent((i) => (i + 1) % items.length)
      if (e.key === "Escape") onOpenChange(false)
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [open, items.length, onOpenChange])

  if (!items.length) return null
  const item = items[current]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="w-[min(860px,calc(100vw-2rem))] gap-0 overflow-hidden border border-zinc-800 bg-zinc-950 p-0 sm:max-w-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex items-center justify-center bg-black p-4">
          {item.type === "video" ? (
            <video
              key={item.url}
              src={item.url}
              controls
              autoPlay
              className="min-h-[60vh] max-h-[60vh] max-w-[90vw] object-contain"
            />
          ) : (
            <img
              src={item.url}
              alt=""
              className="min-h-[60vh] max-h-[60vh] max-w-[90vw] object-contain"
            />
          )}

          {/* Đóng */}
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute right-3 top-3 rounded-md border border-zinc-700 bg-zinc-900/80 p-1.5 text-zinc-400 backdrop-blur-sm transition hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="size-4" />
          </button>

          {/* Counter */}
          {items.length > 1 && (
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-zinc-700 bg-black/60 px-3 py-0.5 text-xs text-zinc-400 backdrop-blur-sm">
              {current + 1} / {items.length}
            </span>
          )}

          {/* Prev / Next */}
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-700 bg-zinc-900/80 p-2 text-zinc-300 backdrop-blur-sm transition hover:bg-zinc-800"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-zinc-700 bg-zinc-900/80 p-2 text-zinc-300 backdrop-blur-sm transition hover:bg-zinc-800"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
        </div>

        {/* Thumbnail strip — chỉ hiện khi có nhiều hơn 1 */}
        {items.length > 1 && (
          <div className="flex gap-1.5 overflow-x-auto border-t border-zinc-800 bg-zinc-950 p-2">
            {items.map((it, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => { e.stopPropagation(); setCurrent(idx) }}
                className={[
                  "relative h-14 w-14 shrink-0 overflow-hidden rounded-md border-2 transition",
                  idx === current ? "border-zinc-100" : "border-zinc-700 opacity-50 hover:opacity-90",
                ].join(" ")}
              >
                {it.type === "image" ? (
                  <img src={it.url} alt="" className="size-full object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center bg-zinc-800">
                    <svg className="size-5 fill-white" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
interface ChatMessagesProps {
  messages: ChatMessage[]
  typingUsers?: string[]
  scrollContainerRef: React.RefObject<HTMLDivElement>
}

export function ChatMessages({ messages, typingUsers = [], scrollContainerRef }: ChatMessagesProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([])
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const bottomRef = useRef<HTMLDivElement>(null)

  const openLightbox = (items: LightboxItem[], index: number) => {
    setLightboxItems(items)
    setLightboxIndex(index)
    setLightboxOpen(true)
  }
useLayoutEffect(() => {
  bottomRef.current?.scrollIntoView({
    behavior: "auto",
    block: "end",
  })

  const timeout = setTimeout(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    })
  }, 100)

  return () => clearTimeout(timeout)
}, [messages])

  return (
    <div className="flex flex-col justify-start py-4">
      <div className="mb-4 flex items-center gap-3 text-zinc-500 dark:text-zinc-400">
        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-700" />
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">Hôm nay</span>
        <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-700" />
      </div>

      <div className="space-y-4">
        {messages.map((message) => {
          const allMedia: LightboxItem[] = [
            ...(message.images?.map((url) => ({ type: "image" as const, url })) ?? []),
            ...(message.videos?.map((url) => ({ type: "video" as const, url })) ?? []),
          ]
          const total = allMedia.length
          const isMe = message.sender === "me"
          const hasText = Boolean(message.content?.trim())
          const hasMedia = total > 0
          const initials = message.senderName
            ? message.senderName.split(" ").map((w) => w[0]).slice(-2).join("").toUpperCase()
            : "?"

          return (
            <div key={message.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <div className={`flex max-w-[78%] items-end gap-2 ${isMe ? "flex-row-reverse" : ""}`}>
                {!isMe && (
                  <Avatar className="size-7 shrink-0">
                    <AvatarImage src={message.senderAvatar} />
                    <AvatarFallback className="bg-zinc-200 text-[10px] font-semibold text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                )}

                <div className="flex flex-col gap-2">
                  {hasText && (
                    <div className={[
                      "rounded-2xl px-4 py-2.5 text-sm leading-6",
                      isMe
                        ? "rounded-br-md border border-zinc-200 bg-zinc-800 text-zinc-100 dark:bg-zinc-700 dark:border-zinc-600"
                        : "rounded-bl-md border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100",
                    ].join(" ")}>
                      <p>{message.content}</p>
                    </div>
                  )}

                  {hasMedia && (
                    <div className={[
                      "overflow-hidden rounded-2xl p-1",
                      isMe
                        ? "rounded-br-md border border-zinc-200 bg-zinc-800 dark:border-zinc-600 dark:bg-zinc-700"
                        : "rounded-bl-md border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800",
                    ].join(" ")}>
                      <div className={[
                        "grid gap-0.5",
                        total === 1 ? "grid-cols-1" : "grid-cols-2",
                      ].join(" ")}>
                        {allMedia.map((media, index) => {
                          const isFullWidth = total === 1 || (total === 3 && index === 0) || (total === 5 && index === 0)
                          const sizeClass = [
                            isFullWidth ? "col-span-2" : "",
                            total === 1 ? "h-48 w-64 max-w-full" : "",
                            total === 2 ? "h-44 w-full" : "",
                            total === 3 && index === 0 ? "h-48 w-full" : "",
                            total === 3 && index !== 0 ? "h-40 w-full" : "",
                            total === 4 ? "h-36 w-full" : "",
                            total === 5 && index === 0 ? "h-44 w-full" : "",
                            total === 5 && index !== 0 ? "h-32 w-full" : "",
                            total === 6 ? "h-32 w-full" : "",
                            total === 7 && index === 0 ? "h-44 w-full" : "",
                            total === 7 && index !== 0 ? "h-28 w-full" : "",
                            total === 8 ? "h-28 w-full" : "",
                            total === 9 ? "h-28 w-full" : "",
                            total >= 10 ? "h-24 w-full" : "",
                          ].join(" ")

                          if (message.isUploading) {
                            return (
                              <div
                                key={index}
                                className={`relative overflow-hidden rounded-md ${sizeClass}`}
                              >
                                {media.type === "image" ? (
                                  <img
                                    src={media.url}
                                    alt=""
                                    className="size-full object-cover"
                                  />
                                ) : (
                                  <video
                                    src={media.url}
                                    className="size-full object-cover"
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                  />
                                )}

                                {/* overlay loading */}
                                <div className="absolute inset-0 bg-black/25" />

                                {/* shimmer */}
                                <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                                {/* icon video */}
                                {media.type === "video" && (
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="flex size-10 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm">
                                      <svg className="size-5 fill-white" viewBox="0 0 24 24">
                                        <path d="M8 5v14l11-7z" />
                                      </svg>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )
                          }

                          return media.type === "image" ? (
                            <img
                              key={index}
                              src={media.url}
                              alt="Ảnh"
                              className={`rounded-md object-cover cursor-pointer hover:opacity-90 transition-opacity ${sizeClass}`}
                              onClick={() => openLightbox(allMedia, index)}
                            />
                          ) : (
                            <div
                              key={index}
                              className={`relative cursor-pointer rounded-md overflow-hidden ${sizeClass}`}
                              onClick={() => openLightbox(allMedia, index)}
                            >
                              <video
                                src={media.url}
                                preload="metadata"
                                className="size-full object-cover pointer-events-none"
                              />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/20 transition">
                                <div className="flex size-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm">
                                  <svg className="size-5 fill-white" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z" />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {!hasText && !hasMedia && (
                    <div className={[
                      "rounded-2xl px-4 py-2.5 text-sm italic leading-6 text-zinc-400 dark:text-zinc-500",
                      isMe
                        ? "rounded-br-md border border-zinc-200 bg-zinc-800 dark:bg-zinc-700 dark:border-zinc-600"
                        : "rounded-bl-md border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800",
                    ].join(" ")}>
                      <p>Tin nhắn không hỗ trợ</p>
                    </div>
                  )}
                </div>
              </div>

              <p className={`mt-1 text-[11px] text-zinc-400 dark:text-zinc-500 ${isMe ? "pr-1" : "pl-9"}`}>
                {message.time}
              </p>
            </div>
          )
        })}

       {(typingUsers ?? []).length > 0 && (
          <div className="flex items-center gap-2">
            <Avatar className="size-7">
              <AvatarFallback className="bg-zinc-200 text-[10px] text-zinc-600 dark:bg-zinc-700 dark:text-zinc-200">...</AvatarFallback>
            </Avatar>
            <div className="rounded-2xl rounded-bl-md border border-zinc-200 bg-white px-4 py-2.5 dark:border-zinc-700 dark:bg-zinc-800">
              <div className="flex items-center gap-1">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="size-1.5 animate-bounce rounded-full bg-zinc-400 dark:bg-zinc-500"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <ChatLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        items={lightboxItems}
        initialIndex={lightboxIndex}
      />
    </div>
  )
}