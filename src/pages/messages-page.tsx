import { useState, useRef, useEffect } from "react";
import { LeftSidebar } from "@/components/layout/left-sidebar-client";
import {
  ChatMessages,
  SellerInfoPanel,
  ConversationList,
} from "@/components/client/messages";
import type { Conversation } from "@/components/client/messages";
import { ChatFooter } from "@/components/client/messages/chat-footer";
type ChatMessage = {
  id: number;
  sender: "me" | "them";
  content?: string;
  images?: string[];
  time: string;
};

const conversations: Conversation[] = [
  {
    id: "1",
    username: "minhhoang.dev",
    lastMessage:
      "Được bạn ơi! Chiều tối mình rảnh, khoảng 18h-20h bạn OK không?",
    time: "09:14",
    unread: 0,
    isOnline: true,
    productTitle: "MacBook Pro M1 2020",
  },
  {
    id: "2",
    username: "tran_thuy",
    lastMessage: "Máy này còn bảo hành không bạn?",
    time: "08:45",
    unread: 2,
    isOnline: true,
    productTitle: "iPhone 15 Pro Max",
  },
  {
    id: "3",
    username: "leminh_tech",
    lastMessage: "Cảm ơn bạn đã mua hàng!",
    time: "Hôm qua",
    unread: 0,
    isOnline: false,
    productTitle: "AirPods Pro 2",
  },
  {
    id: "4",
    username: "ngocanh.store",
    lastMessage: "Bạn ơi, mình giao hàng được không?",
    time: "Hôm qua",
    unread: 1,
    isOnline: true,
    productTitle: "Samsung Galaxy S24",
  },
  {
    id: "5",
    username: "huy.digital",
    lastMessage: "Deal luôn nhé!",
    time: "2 ngày",
    unread: 0,
    isOnline: false,
    productTitle: "iPad Air M2",
  },
];

const mockMessagesByConversation: Record<string, ChatMessage[]> = {
  "1": [
    {
      id: 1,
      sender: "them",
      content: "Chào bạn! Bạn đang quan tâm đến chiếc MacBook M1 của mình à?",
      time: "10:32",
    },
    {
      id: 2,
      sender: "me",
      content: "Đúng rồi bạn! Máy còn bao nhiêu pin cycle vậy?",
      time: "10:35",
    },
    {
      id: 3,
      sender: "them",
      content:
        "Mới dùng 8 tháng, cycle khoảng 187. Pin còn 96% health. Có đủ hộp + sạc zin Apple nhé.",
      time: "10:37",
    },
    {
      id: 4,
      sender: "me",
      content: "Ngon đó! Mình ở Cầu Giấy, có thể test máy trực tiếp không bạn?",
      time: "10:41",
    },
    {
      id: 5,
      sender: "them",
      content: "Mình gửi bạn vài ảnh máy nè:",
      time: "10:42",
    },
    {
      id: 6,
      sender: "them",
      content: "Được bạn ơi! Chiều tối mình rảnh, khoảng 18h-20h bạn OK không?",
      time: "09:14",
    },
  ],
  "2": [
    {
      id: 1,
      sender: "me",
      content: "Chào bạn, máy iPhone 15 Pro Max này còn không?",
      time: "08:30",
    },
    {
      id: 2,
      sender: "them",
      content: "Còn bạn ơi! Máy mới 99%, pin 100% health luôn.",
      time: "08:35",
    },
    {
      id: 3,
      sender: "me",
      content: "Máy này còn bảo hành không bạn?",
      time: "08:45",
    },
  ],
  "3": [
    {
      id: 1,
      sender: "them",
      content: "Cảm ơn bạn đã mua hàng!",
      time: "Hôm qua",
    },
    {
      id: 2,
      sender: "me",
      content: "Cảm ơn bạn! Máy đẹp lắm.",
      time: "Hôm qua",
    },
  ],
  "4": [
    {
      id: 1,
      sender: "them",
      content: "Bạn ơi, mình giao hàng được không?",
      time: "Hôm qua",
    },
  ],
  "5": [
    {
      id: 1,
      sender: "me",
      content: "Bạn cho mình giảm thêm được không?",
      time: "2 ngày",
    },
    { id: 2, sender: "them", content: "Deal luôn nhé!", time: "2 ngày" },
  ],
};

const sellerInfoByConversation: Record<string, any> = {
  "1": {
    username: "minhhoang.dev",
    joinDate: "Hà Nội - Tham gia 2022",
    trustScore: "4.8 - 98 điểm uy tín",
    stats: { sold: 34, active: 2, responseRate: "100%", responseTime: "<1h" },
    listings: [
      {
        title: "MacBook Pro M1",
        price: "20.900.000 đ",
        status: "Bán",
        emoji: "💻",
      },
      {
        title: "AirPods Pro 2",
        price: "4.200.000 đ",
        status: "Đã bán",
        emoji: "🎧",
      },
    ],
    meetLocation: {
      name: "Keangnam Landmark",
      address: "Cầu Giấy, Hà Nội - ~2.3km",
    },
    sharedImages: [],
    notes: [
      "Gặp mặt ở nơi công cộng",
      "Kiểm tra kỹ trước khi thanh toán",
      "Không chuyển khoản trước khi gặp",
    ],
  },
  "2": {
    username: "tran_thuy",
    joinDate: "TP.HCM - Tham gia 2023",
    trustScore: "4.5 - 85 điểm uy tín",
    stats: { sold: 12, active: 3, responseRate: "95%", responseTime: "<2h" },
    listings: [
      {
        title: "iPhone 15 Pro Max",
        price: "26.500.000 đ",
        status: "Bán",
        emoji: "📱",
      },
    ],
    meetLocation: { name: "Saigon Centre", address: "Quận 1, TP.HCM - ~1.5km" },
    sharedImages: [],
    notes: ["Giao hàng toàn quốc", "Có thể ship nhanh trong ngày"],
  },
};

const defaultSellerInfo = {
  username: "minhhoang.dev",
  joinDate: "Hà Nội - Tham gia 2022",
  trustScore: "4.8 - 98 điểm uy tín",
  stats: { sold: 34, active: 2, responseRate: "100%", responseTime: "<1h" },
  listings: [
    {
      title: "MacBook Pro M1",
      price: "20.900.000 đ",
      status: "Bán",
      emoji: "💻",
    },
    {
      title: "AirPods Pro 2",
      price: "4.200.000 đ",
      status: "Đã bán",
      emoji: "🎧",
    },
  ],
  meetLocation: {
    name: "Keangnam Landmark",
    address: "Cầu Giấy, Hà Nội - ~2.3km",
  },
  sharedImages: [],
  notes: [
    "Gặp mặt ở nơi công cộng",
    "Kiểm tra kỹ trước khi thanh toán",
    "Không chuyển khoản trước khi gặp",
  ],
};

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
    </svg>`,
  )}`;
}

const reactionOptions = [
  { id: "like", emoji: "👍", label: "Thích" },
  { id: "love", emoji: "❤️", label: "Yêu thích" },
  { id: "haha", emoji: "😂", label: "Haha" },
  { id: "wow", emoji: "😮", label: "Wow" },
  { id: "sad", emoji: "😢", label: "Buồn" },
  { id: "angry", emoji: "😡", label: "Phẫn nộ" },
];

export function MessagesPage() {
  const [selectedConversation, setSelectedConversation] = useState<
    string | null
  >(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const emojiRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) {
        setShowEmoji(false);
      }
    };
    if (showEmoji) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showEmoji]);

  const currentMessages = selectedConversation
    ? [...(mockMessagesByConversation[selectedConversation] || []), ...messages]
    : [];
  const currentSellerInfo = selectedConversation
    ? sellerInfoByConversation[selectedConversation] || defaultSellerInfo
    : defaultSellerInfo;

  const canSend = draft.trim().length > 0;

  const handleSelectConversation = (id: string) => {
    setSelectedConversation(id);
    setMessages([]);
    setDraft("");
    setShowEmoji(false);
  };

  const handleSend = () => {
    if (!canSend) return;

    const newMessage: ChatMessage = {
      id: Date.now(),
      sender: "me",
      content: draft.trim(),
      time: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, newMessage]);
    setDraft("");
    setShowEmoji(false);
  };

  const appendEmoji = (emoji: string) => {
    setDraft((prev) => `${prev}${emoji}`);
  };

  const handleMockSendImages = () => {
    const mockImages = [
      buildMockImage("MacBook M1", "Top view - silver", "#334155"),
      buildMockImage("MacBook M1", "Open screen angle", "#374151"),
    ];

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: "me",
        content: "Mình gửi thêm ảnh để bạn xem.",
        images: mockImages,
        time: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
  };

  return (
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar />

      {/* Chat Area - bên phải */}
      <section className="grid min-h-[calc(100vh-92px)] flex-1 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_310px]">
        {/* Chat container */}
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
          {/* Conversation list header */}
          <ConversationList
            conversations={conversations}
            selectedId={selectedConversation}
            onSelect={handleSelectConversation}
          />

          {selectedConversation ? (
            <div className="min-h-0 flex-1 overflow-y-auto bg-zinc-900 px-4 ">
              <ChatMessages
                messages={currentMessages}
                isRecording={isRecording}
              />
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center bg-zinc-900 p-8">
              <div className="text-center">
                <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-zinc-800">
                  <svg
                    className="size-8 text-zinc-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                </div>
                <h3 className="mb-2 text-lg font-semibold text-zinc-200">
                  Chọn một cuộc trò chuyện
                </h3>
                <p className="text-sm text-zinc-500">
                  Chọn một cuộc trò chuyện từ danh sách bên trên để bắt đầu nhắn
                  tin
                </p>
              </div>
            </div>
          )}

          {/* Input area */}
          <footer className="border-t border-zinc-800 bg-zinc-950 px-4 py-2">
            {showEmoji && (
              <div ref={emojiRef} className="relative mb-2">
                <div className="absolute left-12 z-50 -top-8 flex gap-1 overflow-hidden rounded-full border border-zinc-700 bg-zinc-900 px-2 shadow-xl shadow-black/50">
                  {reactionOptions.map((reaction) => (
                    <button
                      key={reaction.id}
                      type="button"
                      title={reaction.label}
                      onClick={() => {
                        appendEmoji(reaction.emoji);
                        setShowEmoji(false);
                      }}
                      className="flex size-9 items-center justify-center rounded-full text-xl transition hover:scale-125 hover:bg-zinc-800"
                    >
                      {reaction.emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <ChatFooter
              draft={draft}
              onDraftChange={setDraft}
              onSend={handleSend}
              onToggleEmoji={() => setShowEmoji((p) => !p)}
              canSend={canSend}
              isRecording={isRecording}
              onToggleRecording={() => setIsRecording((p) => !p)}
              onMockSendImages={handleMockSendImages}
            />
          </footer>
        </div>

        {/* Seller Info Panel */}
        <div className="hidden overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 xl:block">
          <SellerInfoPanel {...currentSellerInfo} />
        </div>
      </section>
    </main>
  );
}
