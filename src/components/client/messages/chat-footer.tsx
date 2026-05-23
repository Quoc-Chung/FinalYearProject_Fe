import {
    SendHorizonal,
    Smile,
    Paperclip,
    ImageIcon,
    Mic,
    StopCircle,
    Camera,
    Loader2,
    X,
  } from "lucide-react"
  import { useState, useRef, useEffect } from "react"
  
  interface PreviewImage {
    file: File
    url: string
  }
  
  interface ChatFooterProps {
    draft: string
    onDraftChange: (value: string) => void
    onSend: () => void
    onToggleEmoji: () => void
    canSend: boolean
    isRecording: boolean
    onToggleRecording: () => void
    onAddImages: (files: FileList) => void
    onRemoveImage: (index: number) => void
    previewImages: PreviewImage[]
    isTyping?: boolean
    isUploading?: boolean
    typingUsers?: string[]
  }
  
  export function ChatFooter({
    draft,
    onDraftChange,
    onSend,
    onToggleEmoji,
    canSend,
    isRecording,
    onToggleRecording,
    onAddImages,
    onRemoveImage,
    previewImages,
    isTyping,
    isUploading,
    typingUsers,
  }: ChatFooterProps) {
    const [showAttachMenu, setShowAttachMenu] = useState(false)
    const attachRef = useRef<HTMLDivElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
  
    useEffect(() => {
      const handleClickOutside = (e: MouseEvent) => {
        if (attachRef.current && !attachRef.current.contains(e.target as Node)) {
          setShowAttachMenu(false)
        }
      }
      if (showAttachMenu) {
        document.addEventListener("mousedown", handleClickOutside)
      }
      return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [showAttachMenu])
  
    const handleImageClick = () => {
      fileInputRef.current?.click()
      setShowAttachMenu(false)
    }
  
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        onAddImages(e.target.files)
        e.target.value = ""
      }
    }
  
    const attachments = [
      { 
        icon: ImageIcon,  
        label: "Hình ảnh",  
        onClick: handleImageClick, 
        color: "text-green-400",  
        bg: "bg-green-400/10"  
      },
      { 
        icon: Mic,        
        label: "Video",  
        onClick: () => {},      
        color: "text-purple-400", 
        bg: "bg-purple-400/10" 
      },
      { 
        icon: Camera,   
        label: "Chụp ảnh",  
        onClick: handleImageClick,     
        color: "text-blue-400",   
        bg: "bg-blue-400/10"   
      },
    ]
  
    return (
      <div className="border-zinc-800 bg-zinc-950 py-2.5">
        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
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
              {typingUsers && typingUsers.length > 0 
                ? `${typingUsers[0]} đang nhập...` 
                : "Đang nhập..."}
            </span>
          </div>
        )}
  
        {/* Preview Images */}
        {previewImages.length > 0 && (
          <div className="mb-2 flex gap-2 overflow-x-auto px-1">
            {previewImages.map((img, index) => (
              <div key={img.url} className="relative shrink-0">
                <img
                  src={img.url}
                  alt="Preview"
                  className="size-16 rounded-lg object-cover"
                />
                <button
                  type="button"
                  onClick={() => onRemoveImage(index)}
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
          <div className="mb-1.5 flex items-center gap-2 rounded-lg bg-blue-500/10 px-3 py-1.5">
            <Loader2 className="size-3.5 animate-spin text-blue-400" />
            <span className="text-xs text-blue-400">Đang tải ảnh lên...</span>
          </div>
        )}
  
        {/* Attachment dropdown */}
        {showAttachMenu && (
          <div ref={attachRef} className="relative mb-2">
            <div className="absolute left-4 -top-52 z-50 w-44 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 shadow-xl shadow-black/50">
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
  
        {/* Recording indicator */}
        {isRecording && (
          <div className="mb-2 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-1 py-1.5">
            <div className="size-2 animate-pulse rounded-full bg-red-500" />
            <span className="text-xs font-medium text-red-400">Đang ghi âm...</span>
            <span className="ml-auto text-[10px] text-red-400/60">Nhấn nút mic để dừng</span>
          </div>
        )}
  
        {/* Main input row */}
        <div className="flex items-center gap-1.5">
          {/* Attach toggle */}
          <button
            type="button"
            onClick={() => setShowAttachMenu((p) => !p)}
            className={[
              "flex size-9 shrink-0 items-center justify-center rounded-full border transition-all",
              showAttachMenu
                ? "border-blue-500/40 bg-blue-500/10 text-blue-400"
                : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-200",
            ].join(" ")}
            title="Đính kèm"
          >
            <Paperclip className="size-4" />
          </button>
  
          {/* Emoji */}
          <button
            type="button"
            onClick={onToggleEmoji}
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-400 transition-all hover:border-zinc-600 hover:bg-zinc-800 hover:text-yellow-400"
            title="Biểu tượng cảm xúc"
          >
            <Smile className="size-4" />
          </button>
  
          {/* Text input */}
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
  
          {/* Voice recording */}
          <button
            type="button"
            onClick={onToggleRecording}
            className={[
              "flex size-9 shrink-0 items-center justify-center rounded-full border transition-all",
              isRecording
                ? "border-red-500/40 bg-red-500/10 text-red-400"
                : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-200",
            ].join(" ")}
            title={isRecording ? "Dừng ghi âm" : "Ghi âm"}
          >
            {isRecording
              ? <StopCircle className="size-4 animate-pulse" />
              : <Mic className="size-4" />
            }
          </button>
  
          {/* Send */}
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
            title="Gửi"
          >
            <SendHorizonal className="size-4" />
          </button>
        </div>
      </div>
    )
  }
