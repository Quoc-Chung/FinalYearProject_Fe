import { useMemo, useState } from "react"
import {
  Image as ImageIcon,
  Mic,
} from "lucide-react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import {
  ChatHeader,
  ChatMessages,
  ChatAttachments,
  ChatInput,
  SellerInfoPanel,
} from "@/components/client/messages"

type ChatMessage = {
  id: number
  sender: "me" | "them"
  content?: string
  images?: string[]
  time: string
}

const initialMessages: ChatMessage[] = [
  { id: 1, sender: "them", content: "Chào bạn! Bạn đang quan tâm đến chiếc MacBook M1 của mình à?", time: "10:32" },
  { id: 2, sender: "me", content: "Đúng rồi bạn! Máy còn bao nhiêu pin cycle vậy?", time: "10:35" },
  {
    id: 3,
    sender: "them",
    content: "Mới dùng 8 tháng, cycle khoảng 187. Pin còn 96% health. Có đủ hộp + sạc zin Apple nhé.",
    time: "10:37",
  },
  { id: 4, sender: "me", content: "Ngon đó! Mình ở Cầu Giấy, có thể test máy trực tiếp không bạn?", time: "10:41" },
  {
    id: 41,
    sender: "them",
    content: "Mình gửi bạn vài ảnh máy nè:",
    images: [
      buildMockImage("MacBook M1", "Top view - silver", "#334155"),
      buildMockImage("MacBook M1", "Open screen angle", "#374151"),
    ],
    time: "10:42",
  },
  { id: 5, sender: "them", content: "Được bạn ơi! Chiều tối mình rảnh, khoảng 18h-20h bạn OK không?", time: "09:14" },
]

const emojiList = ["😀", "😂", "😍", "👍", "🙏", "🔥", "❤️", "🎉"]

function buildMockImage(title: string, subtitle: string, tone: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='600' viewBox='0 0 900 600'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='${tone}'/>
          <stop offset='100%' stop-color='#111827'/>
        </linearGradient>
      </defs>
      <rect width='900' height='600' fill='url(#g)'/>
      <rect x='44' y='44' width='812' height='512' rx='24' fill='rgba(255,255,255,0.08)' stroke='rgba(255,255,255,0.22)'/>
      <rect x='96' y='132' width='340' height='250' rx='20' fill='rgba(255,255,255,0.14)'/>
      <rect x='466' y='168' width='300' height='188' rx='16' fill='rgba(0,0,0,0.4)'/>
      <text x='96' y='454' fill='#ffffff' font-family='Segoe UI, Arial, sans-serif' font-size='52' font-weight='700'>${title}</text>
      <text x='96' y='500' fill='rgba(255,255,255,0.78)' font-family='Segoe UI, Arial, sans-serif' font-size='28'>${subtitle}</text>
    </svg>`
  )}`
}

const chatImageSeeds = [
  buildMockImage("MacBook M1", "Top view - silver", "#334155"),
  buildMockImage("MacBook M1", "Open screen angle", "#374151"),
  buildMockImage("MacBook details", "Keyboard and body", "#475569"),
  buildMockImage("Accessories", "Charger and cable", "#4b5563"),
  buildMockImage("Package", "Box and receipt", "#3f3f46"),
  buildMockImage("Device check", "Ports and corners", "#52525b"),
]

const mockImageGroups = [
  [chatImageSeeds[2], chatImageSeeds[3]],
  [chatImageSeeds[3], chatImageSeeds[4], chatImageSeeds[5]],
]

const sharedImageUrls = [
  chatImageSeeds[0],
  chatImageSeeds[1],
  chatImageSeeds[2],
  chatImageSeeds[3],
  chatImageSeeds[4],
  chatImageSeeds[5],
]

const sellerInfo = {
  username: "minhhoang.dev",
  joinDate: "Hà Nội - Tham gia 2022",
  trustScore: "4.8 - 98 điểm uy tín",
  stats: {
    sold: 34,
    active: 2,
    responseRate: "100%",
    responseTime: "<1h",
  },
  listings: [
    { title: "MacBook Pro M1", price: "20.900.000 đ", status: "Bán", emoji: "💻" },
    { title: "AirPods Pro 2", price: "4.200.000 đ", status: "Đã bán", emoji: "🎧" },
  ],
  meetLocation: {
    name: "Keangnam Landmark",
    address: "Cầu Giấy, Hà Nội - ~2.3km",
  },
  sharedImages: sharedImageUrls,
  notes: [
    "Gặp mặt ở nơi công cộng",
    "Kiểm tra kỹ trước khi thanh toán",
    "Không chuyển khoản trước khi gặp",
  ],
}

export function MessagesPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [draft, setDraft] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const [showEmoji, setShowEmoji] = useState(false)
  const [mockImageIndex, setMockImageIndex] = useState(0)

  const canSend = draft.trim().length > 0
  const displayedMessages = useMemo(() => messages, [messages])

  const discoverItemsForMessages = discoverItems.map((item) => ({
    ...item,
    active: false,
  }))

  const mineItemsForMessages = mineItems.map((item) => ({
    ...item,
    active: item.label === "Tin nhắn",
  }))

  const handleSend = () => {
    if (!canSend) return

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: "me",
        content: draft.trim(),
        time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      },
    ])
    setDraft("")
    setShowEmoji(false)
  }

  const appendEmoji = (emoji: string) => {
    setDraft((prev) => `${prev}${emoji}`)
  }

  const handleMockSendImages = () => {
    const nextImages = mockImageGroups[mockImageIndex % mockImageGroups.length]

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: "me",
        content: "Mình gửi thêm ảnh để bạn xem.",
        images: nextImages,
        time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      },
    ])
    setMockImageIndex((prev) => prev + 1)
  }

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItemsForMessages}
        categoryItems={categoryItems}
        mineItems={mineItemsForMessages}
        helpItems={helpItems}
      />

      <section className="grid min-h-[calc(100vh-92px)] flex-1 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_310px]">
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
          <ChatHeader username={sellerInfo.username} status={sellerInfo.joinDate} />

          <div className="min-h-0 flex-1 overflow-y-auto bg-zinc-900 px-4 py-5">
            <ChatMessages messages={displayedMessages} isRecording={isRecording} />
          </div>

          <footer className="border-t border-zinc-800 bg-zinc-950 px-4 py-3">
            {showEmoji ? (
              <div className="mb-2 flex flex-wrap gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900 p-2">
                {emojiList.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => appendEmoji(emoji)}
                    className="rounded-md px-2 py-1 text-lg transition hover:bg-zinc-800"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            ) : null}

            <ChatAttachments
              onMockSendImages={handleMockSendImages}
              isRecording={isRecording}
              onToggleRecording={() => setIsRecording((prev) => !prev)}
            />

            <ChatInput
              draft={draft}
              onDraftChange={setDraft}
              onSend={handleSend}
              onToggleEmoji={() => setShowEmoji((prev) => !prev)}
              canSend={canSend}
            />
          </footer>
        </div>

        <SellerInfoPanel {...sellerInfo} />
      </section>
    </main>
  )
}
