import { ImageIcon, Mic, Paperclip } from "lucide-react"

interface ChatAttachmentsProps {
  onMockSendImages: () => void
  isRecording: boolean
  onToggleRecording: () => void
}

export function ChatAttachments({ onMockSendImages, isRecording, onToggleRecording }: ChatAttachmentsProps) {
  return (
    <div className="mb-2 flex flex-wrap items-center gap-2">
      <button
        type="button"
        className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800"
      >
        <Paperclip className="mr-1 inline size-3.5" />
        Đính kèm
      </button>
      <button
        type="button"
        onClick={onMockSendImages}
        className="rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300 transition hover:bg-zinc-800"
      >
        <ImageIcon className="mr-1 inline size-3.5" />
        Gửi ảnh (mock)
      </button>
      <button
        type="button"
        onClick={onToggleRecording}
        className={[
          "rounded-full border px-3 py-1 text-xs transition",
          isRecording
            ? "border-zinc-500 bg-zinc-800 text-zinc-100"
            : "border-zinc-700 text-zinc-300 hover:bg-zinc-800",
        ].join(" ")}
      >
        <Mic className="mr-1 inline size-3.5" />
        {isRecording ? "Dừng ghi âm" : "Ghi âm (mock)"}
      </button>
    </div>
  )
}
