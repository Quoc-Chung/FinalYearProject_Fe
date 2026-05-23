import {
  SendHorizonal,
  Smile,
  Paperclip,
  ImageIcon,
  Video,
  X,
} from "lucide-react"
import { useState, useRef, useEffect } from "react"
import Picker from "@emoji-mart/react"
import data from "@emoji-mart/data"

interface PreviewFile {
  file: File
  url: string
  type: "image" | "video" | "document"
}

interface ChatFooterProps {
  draft: string
  onDraftChange: (value: string) => void
  onSend: () => void
  canSend: boolean
  onAddFiles: (files: FileList, type: "image" | "video") => void
  onRemoveFile: (index: number) => void
  previewFiles: PreviewFile[]
  isTyping?: boolean
  isUploading?: boolean
  typingUsers?: string[]
}

export function ChatFooter({
  draft,
  onDraftChange,
  onSend,
  canSend,
  onAddFiles,
  onRemoveFile,
  previewFiles,
  isTyping,
  isUploading,
  typingUsers,
}: ChatFooterProps) {
  const [showAttachMenu, setShowAttachMenu] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const attachRef = useRef<HTMLDivElement>(null)
  const emojiRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const imageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)


  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (attachRef.current && !attachRef.current.contains(e.target as Node))
        setShowAttachMenu(false)
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node))
        setShowEmojiPicker(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleEmojiSelect = (emoji: { native: string }) => {
    onDraftChange(draft + emoji.native)
  }
  const attachments = [
    {
      icon: ImageIcon,
      label: "Hình ảnh",
      onClick: () => imageInputRef.current?.click(),
      color: "text-green-400",
    },
    {
      icon: Video,
      label: "Video",
      onClick: () => videoInputRef.current?.click(),
      color: "text-pink-400",
    },
  ]

  return (
    <div className="relative border-zinc-800 bg-zinc-950 py-2.5">
      {/* Image input */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) {
            onAddFiles(e.target.files, "image")
            e.target.value = ""
          }
        }}
      />

      {/* Video input */}
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) {
            onAddFiles(e.target.files, "video")
            e.target.value = ""
          }
        }}
      />
      {/* Typing indicator */}
      {isTyping && (
        <div className="mb-1.5 flex items-center gap-1.5">
          <div className="flex gap-0.5">
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="size-1.5 animate-bounce rounded-full bg-zinc-500"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
          <span className="text-[11px] text-zinc-500">
            {typingUsers?.length ? `${typingUsers[0]} đang nhập...` : "Đang nhập..."}
          </span>
        </div>
      )}

      {previewFiles.length > 0 && (
        <div className="mb-2 flex gap-2 overflow-x-auto px-1">
          {previewFiles.map((item, index) => (
            <div
              key={item.url}
              className="relative flex w-24 shrink-0 flex-col rounded-lg bg-zinc-900 p-1"
            >
              {/* IMAGE */}
              {item.type === "image" && (
                <img
                  src={item.url}
                  alt="Preview"
                  className="h-20 w-full rounded object-cover"
                />
              )}

              {/* VIDEO */}
              {item.type === "video" && (
                <video
                  src={item.url}
                  controls
                  className="h-20 w-full rounded object-cover"
                />
              )}



              <button
                type="button"
                onClick={() => onRemoveFile(index)}
                className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Uploading indicator */}
      {isUploading && (
        <div className="mb-2 flex items-center gap-2.5 px-1">
          <div className="relative flex h-7 flex-1 items-center overflow-hidden rounded-full border border-blue-500/20 bg-zinc-900 px-3">
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.4s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-blue-500/10 to-transparent" />
            <span className="relative mr-2 flex size-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-blue-400" />
            </span>
            <span className="relative text-[11px] font-medium tracking-wide text-blue-400/80">
              Đang tải ảnh lên
            </span>
            <span className="ml-0.5 flex gap-0.5">
              {[0, 200, 400].map((d) => (
                <span
                  key={d}
                  className="size-0.5 animate-bounce rounded-full bg-blue-400/60"
                  style={{ animationDelay: `${d}ms` }}
                />
              ))}
            </span>
          </div>
        </div>
      )}

      {/* Attach dropdown */}
      {showAttachMenu && (
        <div ref={attachRef} className="relative mb-2">
          <div className="absolute left-4 -top-20 z-50 w-44 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 shadow-xl shadow-black/50">
            <div className="py-1">
              {attachments.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={item.onClick}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-zinc-800 ${item.color}`}
                >
                  <item.icon className="size-4" />
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Emoji Picker */}
      {showEmojiPicker && (
        <div ref={emojiRef} className="absolute bottom-16 left-2 z-50">
          <Picker
            data={data}
            onEmojiSelect={handleEmojiSelect}
            theme="dark"
            locale="vi"
            previewPosition="none"
            skinTonePosition="none"
          />
        </div>
      )}

      {/* Main input row */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowAttachMenu((p) => !p)}
          className={[
            "flex size-9 shrink-0 items-center justify-center rounded-full border transition-all",
            showAttachMenu
              ? "border-blue-500/40 bg-blue-500/10 text-blue-400"
              : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-200",
          ].join(" ")}
        >
          <Paperclip className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => setShowEmojiPicker((p) => !p)}
          className={[
            "flex size-9 shrink-0 items-center justify-center rounded-full border transition-all",
            showEmojiPicker
              ? "border-yellow-500/40 bg-yellow-500/10 text-yellow-400"
              : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:bg-zinc-800 hover:text-yellow-400",
          ].join(" ")}
        >
          <Smile className="size-4" />
        </button>

        <div className="relative flex-1">
          <input
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                onSend()
              }
            }}
            placeholder="Nhập tin nhắn..."
            className="h-9 w-full rounded-full border border-zinc-700 bg-zinc-900 px-4 text-sm text-zinc-100 outline-none transition-all placeholder:text-zinc-500 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20"
          />
        </div>

        <button
          type="button"
          onClick={onSend}
          disabled={!canSend || isUploading}
          className={[
            "flex size-9 shrink-0 items-center justify-center rounded-full transition-all duration-200",
            canSend && !isUploading
              ? "bg-blue-600 text-white shadow-md shadow-blue-900/30 hover:bg-blue-500"
              : "cursor-not-allowed bg-zinc-800 text-zinc-600",
          ].join(" ")}
        >
          <SendHorizonal className="size-4" />
        </button>
      </div>
    </div>
  )
}