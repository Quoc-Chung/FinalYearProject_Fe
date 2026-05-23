import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { LeftSidebar } from "@/components/layout/left-sidebar-client";
import {
  ChatMessages,
  ConversationList,
} from "@/components/client/messages";
import { SellerInfoPanel } from "@/components/client/messages/seller-info-panel";
import type { Conversation } from "@/components/client/messages";
import { ChatFooter } from "@/components/client/messages/chat-footer";
import conversationAPI from "@/api/conversation/conversationAPI";
import messageAPI from "@/api/message/messageAPI";
import { followUser, unfollowUser } from "@/api/user/userAPI";
import { useChatWebSocket } from "@/hooks/useChatWebSocket";
import type { ChatMessageResponse, TypingEvent, ReadReceiptEvent } from "@/hooks/useChatWebSocket";
import { toast } from "sonner";
import { useAppSelector } from "@/store/index";

type ChatMessage = {
  id: number;
  sender: "me" | "them";
  content?: string;
  images?: string[];
  time: string;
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

const reactionOptions = [
  { id: "like", emoji: "👍", label: "Thích" },
  { id: "love", emoji: "❤️", label: "Yêu thích" },
  { id: "haha", emoji: "😂", label: "Haha" },
  { id: "wow", emoji: "😮", label: "Wow" },
  { id: "sad", emoji: "😢", label: "Buồn" },
  { id: "angry", emoji: "😡", label: "Phẫn nộ" },
];

export function MessagesPage() {
  const location = useLocation();
  const currentUser = useAppSelector((state) => state.auth.user);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState<
    string | null
  >(null);
  const [selectedConversationData, setSelectedConversationData] = useState<any>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [previewImages, setPreviewImages] = useState<{ file: File; url: string }[]>([]);
  const emojiRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [typingUsers, setTypingUsers] = useState<Record<number, TypingEvent>>({});
  const [uploadingImages, setUploadingImages] = useState(false);

  const handleMessageReceived = useCallback((message: ChatMessageResponse) => {
    if (message.senderId === currentUser?.userId) return;
  
    // Extract images from attachments
    let images: string[] | undefined;
    if (message.attachments && message.attachments.length > 0) {
      images = message.attachments
        .filter((a) => a.mediaType === "IMAGE" || a.url)
        .map((a) => a.url);
    }

    if (message.conversationId === parseInt(selectedConversation || "")) {
      setMessages((prev) => [
        ...prev,
        {
          id: message.messageId,
          sender: "them" as const,
          content: message.content || undefined,
          images: images,
          time: new Date(message.createdAt).toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          messageType: message.messageType,
        },
      ]);
    }
  }, [selectedConversation, currentUser?.userId]);

  const handleTypingReceived = useCallback((event: TypingEvent) => {
    // Don't show typing if it's from current user
    if (event.userId === currentUser?.userId) return;

    setTypingUsers((prev) => ({
      ...prev,
      [event.userId]: event,
    }));

    // Clear typing after 3 seconds
    setTimeout(() => {
      setTypingUsers((prev) => {
        const newState = { ...prev };
        delete newState[event.userId];
        return newState;
      });
    }, 3000);
  }, [currentUser?.userId]);

  const handleReadReceiptReceived = useCallback((event: ReadReceiptEvent) => {
    console.log("Read receipt received:", event);
    // Could update message read status here
  }, []);

  // Initialize WebSocket
  const {
    isConnected: _isConnected,
    isConnecting: _isConnecting,
    sendMessage: wsSendMessage,
    sendTyping,
    sendReadReceipt: _sendReadReceipt,
  } = useChatWebSocket({
    conversationId: selectedConversation,
    onMessageReceived: handleMessageReceived,
    onTypingReceived: handleTypingReceived,
    onReadReceiptReceived: handleReadReceiptReceived,
  });

  // Get selected conversation data
  useEffect(() => {
    if (!selectedConversation) {
      setSelectedConversationData(null);
      return;
    }

    const conv = conversations.find((c) => c.id === selectedConversation);
    if (conv) {
      // Find the other participant info from conversations list
      const otherParticipant = conversations.find(
        (c) => c.id === selectedConversation
      );
      setSelectedConversationData(otherParticipant);
    }
  }, [selectedConversation, conversations]);

  // Handle follow/unfollow
  const handleFollowToggle = async () => {
    if (!selectedConversationData?.userId) return;

    setFollowLoading(true);
    try {
      if (isFollowing) {
        await unfollowUser(selectedConversationData.userId);
        setIsFollowing(false);
        toast.success("Đã hủy theo dõi");
      } else {
        await followUser(selectedConversationData.userId);
        setIsFollowing(true);
        toast.success("Đã theo dõi");
      }
    } catch (error) {
      console.error("Lỗi khi theo dõi:", error);
      toast.error("Không thể thực hiện. Vui lòng thử lại.");
    } finally {
      setFollowLoading(false);
    }
  };

  // Fetch conversations from API
  useEffect(() => {
    const fetchConversations = async () => {
      setLoadingConversations(true);
      try {
        // Get all conversations for current user
        const res = await conversationAPI.getAllConversations();
        if (res.status.code === "200" && res.data && Array.isArray(res.data)) {
          const mapped: Conversation[] = res.data.map((conv) => {
            // Find the other participant (not current user)
            const otherParticipant = conv.participants?.find(
              (p) => p.userId !== currentUser?.userId
            ) || conv.creator;

            return {
              id: String(conv.conversationId),
              username: otherParticipant?.fullName || "Người dùng",
              avatar: otherParticipant?.avatarUrl || undefined,
              lastMessage: conv.lastMessage || "Chưa có tin nhắn",
              time: conv.lastMessageAt
                ? new Date(conv.lastMessageAt).toLocaleString("vi-VN", {
                    day: "2-digit",
                    month: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Vừa xong",
              unread: 0,
              isOnline: otherParticipant?.isOnline || false,
              // Store userId for follow functionality
              userId: otherParticipant?.userId,
            };
          });

          setConversations(mapped);

          // Auto-select conversation if passed from navigation state
          const state = location.state as { selectedConversation?: string } | null;
          if (state?.selectedConversation) {
            setSelectedConversation(state.selectedConversation);
            // Clear the state after using it
            window.history.replaceState({}, document.title);
          }
        }
      } catch (error) {
        console.error("Lỗi khi tải danh sách cuộc trò chuyện:", error);
        toast.error("Không thể tải danh sách cuộc trò chuyện");
      } finally {
        setLoadingConversations(false);
      }
    };

    if (currentUser?.userId) {
      fetchConversations();
    }
  }, [location.state, currentUser?.userId]);

  // Fetch messages when selecting a conversation
  useEffect(() => {
    const fetchMessages = async () => {
      if (!selectedConversation) return;

      try {
        const res = await conversationAPI.getMessages(parseInt(selectedConversation));
        if (res.status.code === "200" && res.data) {
          const mapped: ChatMessage[] = res.data.map((msg: any) => ({
            id: msg.messageId,
            sender: msg.senderId === currentUser?.userId ? "me" as const : "them" as const,
            content: msg.content || undefined,
            images: msg.attachments && msg.attachments.length > 0
              ? msg.attachments
                  .filter((a: any) => a.url || a.objectKey)
                  .map((a: any) => a.url || a.objectKey)
              : undefined,
            time: new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            messageType: msg.messageType,
          }));
          setMessages(mapped.reverse()); 
        }
      } catch (error) {
        console.error("Lỗi khi tải tin nhắn:", error);
      }
    };

    fetchMessages();
  }, [selectedConversation, currentUser?.userId]);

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

  const currentMessages = messages;
  const currentSellerInfo = selectedConversation
    ? sellerInfoByConversation[selectedConversation] || defaultSellerInfo
    : defaultSellerInfo;

  const canSend = draft.trim().length > 0 || previewImages.length > 0;

  const handleSelectConversation = (id: string) => {
    setSelectedConversation(id);
    setMessages([]);
    setDraft("");
    setShowEmoji(false);
    setPreviewImages([]);
  };

  // Add images to preview (not sent yet)
  const handleAddImages = (files: FileList) => {
    const newImages: { file: File; url: string }[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const url = URL.createObjectURL(file);
      newImages.push({ file, url });
    }
    setPreviewImages((prev) => [...prev, ...newImages]);
  };

  // Remove image from preview
  const handleRemovePreviewImage = (index: number) => {
    setPreviewImages((prev) => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].url);
      newImages.splice(index, 1);
      return newImages;
    });
  };

  // Clear all preview images
  const clearPreviewImages = () => {
    previewImages.forEach((img) => URL.revokeObjectURL(img.url));
    setPreviewImages([]);
  };

  // Gửi text message
  const handleSendText = () => {
    if (!draft.trim() || !selectedConversation) return;

    const conversationId = parseInt(selectedConversation);

    wsSendMessage({
      conversationId,
      messageType: "TEXT",
      content: draft.trim(),
    });

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: "me" as const,
        content: draft.trim(),
        time: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);

    setDraft("");
  };
  const handleSendImages = async () => {
    if (previewImages.length === 0 || !selectedConversation) return;

    setUploadingImages(true);
    const conversationId = parseInt(selectedConversation);

    try {
      for (let i = 0; i < previewImages.length; i++) {
        const { file, url } = previewImages[i];
        const mimeType = file.type;
        const type = mimeType.startsWith("image/") ? "images" : "documents";

        const presignedRes = await messageAPI.getPresignedUrl(
          file.name,
          mimeType,
          type as "images" | "documents" | "videos"
        );

        const presignedData = presignedRes.data?.[0];
        if (!presignedData) continue;

        await messageAPI.uploadToPresignedUrl(
          presignedData.presignedUrl,
          file,
          mimeType
        );

        wsSendMessage({
          conversationId,
          messageType: type === "images" ? "IMAGE" : "FILE",
          attachments: [
            {
              objectKey: presignedData.objectKey,
              fileName: file.name,
              mimeType: mimeType,
              fileSize: file.size,
            },
          ],
        });

        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + i,
            sender: "me" as const,
            images: [url],
            time: new Date().toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            messageType: "IMAGE",
          },
        ]);
      }

      toast.success("Đã gửi ảnh");
      setPreviewImages([]);;
    } catch (error) {
      console.error("Lỗi khi gửi ảnh:", error);
      toast.error("Không thể gửi ảnh. Vui lòng thử lại.");
    } finally {
      setUploadingImages(false);
    }
  };

  // Gửi tất cả (text + images)
  const handleSend = () => {
    // Gửi images trước nếu có
    if (previewImages.length > 0) {
      handleSendImages();
    }
    // Gửi text
    if (draft.trim()) {
      handleSendText();
    }
    setShowEmoji(false);
  };

  const appendEmoji = (emoji: string) => {
    setDraft((prev) => `${prev}${emoji}`);
  };

  // Handle typing indicator
  const handleDraftChange = (value: string) => {
    setDraft(value);

    // Send typing indicator
    if (value.trim().length > 0) {
      sendTyping(true);

      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set timeout to stop typing after 2 seconds of no input
      typingTimeoutRef.current = setTimeout(() => {
        sendTyping(false);
      }, 2000);
    }
  };
  
  const chatContainerRef = useRef<HTMLDivElement>(null)
  return (
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar />

      {/* Chat Area - bên phải */}
      <section className="grid min-h-[calc(100vh-92px)] flex-1 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_310px]">
        {/* Chat container */}
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
          {/* Conversation list header */}
          <ConversationList
            conversations={conversations}
            selectedId={selectedConversation}
            onSelect={handleSelectConversation}
            isLoading={loadingConversations}
          />

          {selectedConversation ? (
          <div
          ref={chatContainerRef}
          className="min-h-0 flex-1 overflow-y-auto bg-zinc-900 px-4"
        >
              <ChatMessages
                messages={currentMessages}
                isRecording={isRecording}
                scrollContainerRef={chatContainerRef as React.RefObject<HTMLDivElement>}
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
              onDraftChange={handleDraftChange}
              onSend={handleSend}
              onToggleEmoji={() => setShowEmoji((p) => !p)}
              canSend={canSend}
              isRecording={isRecording}
              onToggleRecording={() => setIsRecording((p) => !p)}
              onAddImages={handleAddImages}
              onRemoveImage={handleRemovePreviewImage}
              previewImages={previewImages}
              isTyping={Object.keys(typingUsers).length > 0}
              isUploading={uploadingImages}
              typingUsers={Object.values(typingUsers).map((u) => u.fullName)}
            />
          </footer>
        </div>

        {/* Seller Info Panel */}
        <div className="hidden h-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 xl:block">
          <SellerInfoPanel
            {...currentSellerInfo}
            avatar={selectedConversationData?.avatar}
            userId={selectedConversationData?.userId}
            isFollowing={isFollowing}
            isLoading={followLoading}
            onFollowToggle={handleFollowToggle}
          />
        </div>
      </section>
    </main>
  );
}
