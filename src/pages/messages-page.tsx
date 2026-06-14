import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { ChatMessages, ConversationList } from "@/components/client/messages";
import { SellerInfoPanel } from "@/components/client/messages/seller-info-panel";
import type { Conversation } from "@/components/client/messages";
import { ChatFooter } from "@/components/client/messages/chat-footer";
import conversationAPI from "@/api/conversation/conversationAPI";
import messageAPI from "@/api/message/messageAPI";
import { followUser, unfollowUser, getSellerInfo, getTrustScore } from "@/api/user/userAPI";
import { useChatWebSocket } from "@/hooks/useChatWebSocket";
import type {
  ChatMessageResponse,
  TypingEvent,
  ReadReceiptEvent,
  AttachmentInfo,
  MessageType,
} from "@/hooks/useChatWebSocket";
import { toast } from "sonner";
import { useAppSelector } from "@/store/index";

type ChatMessage = {
  id: number;
  sender: "me" | "them";
  content?: string;
  images?: string[];
  videos?: string[];
  time: string;
  senderName?: string;
  senderAvatar?: string;
  messageType?: string;
  isUploading?: boolean;
};


type MessagePageState = {
  selectedConversation?: string;
  selectedUserId?: number;
};

export function MessagesPage() {
  const location = useLocation();
  const currentUser = useAppSelector((state) => state.auth.user);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [selectedConversationData, setSelectedConversationData] = useState<any>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const previewUrlsRef = useRef<string[]>([]);
  const [focusTrigger, setFocusTrigger] = useState(0);

  // Seller info state
  type SellerStatsLocal = {
    exchanges: number;
    posts: number;
    responseRate: string;
    responseTime: string;
    followers?: number;
    avgRating?: number;
    reviewCount?: number;
  };

  type SellerDisplayInfo = {
    username: string;
    joinDate: string;
    trustScore: string;
    stats: SellerStatsLocal;
    listings: {
      title: string;
      price: number;
      formattedPrice: string;
      postedAt?: string;
      thumbnailUrl?: string;
      mediaType?: "IMAGE" | "VIDEO";
      countReaction?: number;
      countComment?: number;
      postId?: number;
    }[];
    meetLocation: { name: string; address: string };
    sharedImages: string[];
    notes: string[];
  };

  const [sellerInfo, setSellerInfo] = useState<SellerDisplayInfo | null>(null);
  const [sellerLoading, setSellerLoading] = useState(false);

  type PreviewFile = {
    file: File;
    url: string;
    type: "image" | "video" | "document";
  };

  const [previewFiles, setPreviewFiles] = useState<PreviewFile[]>([]);

  const emojiRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [typingUsers, setTypingUsers] = useState<Record<number, TypingEvent>>({});
  const [uploadingImages, setUploadingImages] = useState(false);

  const handleMessageReceived = useCallback(
    (message: ChatMessageResponse) => {
      if (message.senderId === currentUser?.userId) return;
      if (message.conversationId !== Number(selectedConversation)) return;

      const attachments = message.attachments ?? [];
      const images = attachments
        .filter((a) => a.mimeType?.startsWith("image/"))
        .map((a) => a.url);
      const videos = attachments
        .filter((a) => a.mimeType?.startsWith("video/"))
        .map((a) => a.url);

      setMessages((prev) => [
        ...prev,
        {
          id: message.messageId,
          sender: "them",
          content: message.content ?? undefined,
          images: images.length > 0 ? images : undefined,
          videos: videos.length > 0 ? videos : undefined,
          time: new Date(message.createdAt).toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          senderName: message.senderName,
          senderAvatar: message.senderAvatar ?? undefined,
          messageType: message.messageType ?? undefined,
        },
      ]);
    },
    [selectedConversation, currentUser?.userId],
  );

  const handleTypingReceived = useCallback((event: TypingEvent) => {
    if (event.userId === currentUser?.userId) return;

    setTypingUsers((prev) => ({
      ...prev,
      [event.userId]: event,
    }));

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
  }, []);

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
      setSelectedConversationData(conv);
    }
  }, [selectedConversation, conversations]);

  // Fetch seller info when selecting a conversation
  useEffect(() => {
    const fetchSellerInfo = async () => {
      // Get the other participant's userId (not current user)
      const otherParticipant = conversations.find(
        (c) => c.id === selectedConversation
      )?.userId;

      if (!otherParticipant) {
        setSellerInfo(null);
        return;
      }

      setSellerLoading(true);
      try {
        // Call both APIs in parallel using Promise.all
        const [sellerRes, trustRes] = await Promise.all([
          getSellerInfo(otherParticipant),
          getTrustScore(otherParticipant)
        ]);

        if (sellerRes.status.code === "200" && sellerRes.data && sellerRes.data.length > 0) {
          const seller = sellerRes.data[0] as unknown as {
            trustScore: number;
            stats: {
              exchanges: number;
              posts: number;
              responseRate: string;
              responseTime: string;
            };
            listings: {
              title: string;
              price: number;
              formattedPrice: string;
              postedAt?: string;
              thumbnailUrl?: string;
              mediaType?: "IMAGE" | "VIDEO";
              countReaction?: number;
              countComment?: number;
              postId?: number;
            }[];
            meetLocation: { name: string; address: string };
            sharedImages: string[];
            notes: string[];
            username: string;
            joinDate: string;
          };
          const trustData = (trustRes.status.code === "200" && trustRes.data && trustRes.data.length > 0)
            ? (trustRes.data[0] as unknown as { avgRating: number; reviewCount: number; followerCount: number })
            : null;

          const trustScoreText = trustData && trustData.avgRating != null
            ? `${trustData.avgRating.toFixed(1)} • ${trustData.reviewCount} đánh giá`
            : seller.trustScore ? `${seller.trustScore} điểm` : "Chưa có đánh giá";

          const mappedSellerInfo = {
            username: seller.username,
            joinDate: seller.joinDate,
            trustScore: trustScoreText,
            stats: {
              exchanges: seller.listings.length,
              posts: trustData?.followerCount ?? 0,
              responseRate: trustData?.avgRating != null ? `${trustData.avgRating.toFixed(1)}` : "",
              responseTime: trustData?.reviewCount != null ? `${trustData.reviewCount}` : "",
              followers: trustData?.followerCount,
              avgRating: trustData?.avgRating,
              reviewCount: trustData?.reviewCount,
            },
            listings: seller.listings.map((item) => ({
              title: item.title,
              price: item.price,
              formattedPrice: item.formattedPrice,
              thumbnailUrl: item.thumbnailUrl,
              postedAt: item.postedAt,
              postId: item.postId,
              mediaType: item.mediaType,
              countReaction: item.countReaction,
              countComment: item.countComment,
            })),
            meetLocation: seller.meetLocation,
            sharedImages: seller.sharedImages || [],
            notes: seller.notes || [],
          };

          setSellerInfo(mappedSellerInfo);
        } else {
          setSellerInfo(null);
        }
      } catch (error) {
        console.error("Lỗi khi tải thông tin seller:", error);
        setSellerInfo(null);
      } finally {
        setSellerLoading(false);
      }
    };

    if (selectedConversation && conversations.length > 0) {
      fetchSellerInfo();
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

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, []);

  // Fetch conversations from API
  useEffect(() => {
    const fetchConversations = async () => {
      setLoadingConversations(true);
      try {
        const res = await conversationAPI.getAllConversations();
        if (res.status.code === "200" && res.data && Array.isArray(res.data)) {
          const mapped: Conversation[] = res.data.map((conv) => {
            const otherParticipant =
              conv.participants?.find(
                (p) => p.userId !== currentUser?.userId,
              ) || conv.creator;

            return {
              id: String(conv.conversationId),
              username: otherParticipant?.fullName || "Người dùng",
              avatar: otherParticipant?.avatarUrl || undefined,
              lastMessage: typeof conv.lastMessage === 'string' ? conv.lastMessage : (conv.lastMessage as any)?.content || "Chưa có tin nhắn",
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
              userId: otherParticipant?.userId,
            };
          });

          setConversations(mapped);

          const state = location.state as MessagePageState | null;
          if (state?.selectedConversation) {
            setSelectedConversation(state.selectedConversation);
          } else if (mapped.length > 0) {
            setSelectedConversation(mapped[0].id);
          }

          window.history.replaceState({}, document.title);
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
        const res = await conversationAPI.getMessages(
          parseInt(selectedConversation),
        );
        if (res.status.code === "200" && res.data) {
          const mapped: ChatMessage[] = res.data.map((msg: any) => ({
            id: msg.messageId,
            sender:
              msg.senderId === currentUser?.userId
                ? ("me" as const)
                : ("them" as const),
            content: msg.content || undefined,
            images:
              msg.attachments
                ?.filter((a: any) => a.mimeType?.startsWith("image/"))
                .map((a: any) => a.url) || undefined,
            videos:
              msg.attachments
                ?.filter((a: any) => a.mimeType?.startsWith("video/"))
                .map((a: any) => a.url) || undefined,
            time: new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            senderName: msg.senderName,
            senderAvatar: msg.senderAvatar,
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
  const canSend = draft.trim().length > 0 || previewFiles.length > 0;

  const handleSelectConversation = (id: string) => {
    clearPreviewFiles();
    setSelectedConversation(id);
    setMessages([]);
    setDraft("");
    setShowEmoji(false);
    setFocusTrigger((prev) => prev + 1);
  };

  const handleAddFiles = (
    files: FileList,
    type: "image" | "video" | "document",
  ) => {
    const newFiles: PreviewFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const url = URL.createObjectURL(file);
      previewUrlsRef.current.push(url);
      newFiles.push({ file, url, type });
    }

    setPreviewFiles((prev) => [...prev, ...newFiles]);
  };

  const handleRemovePreviewFile = (index: number) => {
    setPreviewFiles((prev) => {
      const newFiles = [...prev];
      const removedFile = newFiles[index];
      if (removedFile) {
        URL.revokeObjectURL(removedFile.url);
        previewUrlsRef.current = previewUrlsRef.current.filter(
          (url) => url !== removedFile.url,
        );
      }
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const clearPreviewFiles = () => {
    previewFiles.forEach((file) => {
      URL.revokeObjectURL(file.url);
    });
    previewUrlsRef.current = [];
    setPreviewFiles([]);
  };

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

  const handleSendFiles = async () => {
    if (previewFiles.length === 0 || !selectedConversation) return;

    setUploadingImages(true);
    const filesToUpload = [...previewFiles];
    const conversationId = parseInt(selectedConversation);
    const tempId = Date.now();

    const imageUrls = filesToUpload
      .filter((img) => img.file.type.startsWith("image/"))
      .map((img) => img.url);
    const videoUrls = filesToUpload
      .filter((img) => img.file.type.startsWith("video/"))
      .map((img) => img.url);
    const messageType: MessageType = "FILE";

    setMessages((prev) => [
      ...prev,
      {
        id: tempId,
        sender: "me",
        images: imageUrls.length ? imageUrls : undefined,
        videos: videoUrls.length ? videoUrls : undefined,
        time: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        messageType,
        isUploading: true,
      },
    ]);

    setPreviewFiles([]);
    const uploadedAttachments: AttachmentInfo[] = [];

    try {
      for (const { file } of filesToUpload) {
        const mimeType = file.type;
        let type: "images" | "videos" | "documents";

        if (mimeType.startsWith("image/")) {
          type = "images";
        } else if (mimeType.startsWith("video/")) {
          type = "videos";
        } else {
          type = "documents";
        }

        const presignedRes = await messageAPI.getPresignedUrl(
          file.name,
          mimeType,
          type,
        );
        const presignedData = presignedRes.data?.[0];

        if (!presignedData) continue;
        await messageAPI.uploadToPresignedUrl(
          presignedData.presignedUrl,
          file,
          mimeType,
        );

        uploadedAttachments.push({
          objectKey: presignedData.objectKey,
          fileName: file.name,
          mimeType,
          fileSize: file.size,
        });
      }

      wsSendMessage({
        conversationId,
        messageType,
        attachments: uploadedAttachments,
      });

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === tempId ? { ...msg, isUploading: false } : msg,
        ),
      );
    } catch (error) {
      console.error("Lỗi khi gửi:", error);
      setMessages((prev) => prev.filter((msg) => msg.id !== tempId));
      toast.error("Không thể gửi file");
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSend = () => {
    if (previewFiles.length > 0) {
      handleSendFiles();
    }
    if (draft.trim()) {
      handleSendText();
    }
    setShowEmoji(false);
  };

  const handleDraftChange = (value: string) => {
    setDraft(value);

    if (value.trim().length > 0) {
      sendTyping(true);
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        sendTyping(false);
      }, 2000);
    }
  };

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Determine which seller info to show
  const displaySellerInfo = sellerInfo;

  return (
    <section className="grid h-[85vh] flex-1 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_310px]">
      {/* Chat container */}
      <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <ConversationList
          conversations={conversations}
          selectedId={selectedConversation}
          onSelect={handleSelectConversation}
          isLoading={loadingConversations}
        />

        {selectedConversation ? (
          <div
            ref={chatContainerRef}
            className="no-scrollbar min-h-0 max-h-[69vh] flex-1 overflow-y-auto bg-zinc-50 px-4 dark:bg-zinc-900"
          >
            <ChatMessages
              messages={currentMessages}
              scrollContainerRef={
                chatContainerRef as React.RefObject<HTMLDivElement>
              }
            />
          </div>
        ) : (
          <div className="flex min-h-0 max-h-[69vh] flex-1 flex-col items-center justify-center bg-zinc-50 p-8 dark:bg-zinc-900">
            <div className="text-center">
              <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                <svg
                  className="size-8 text-zinc-400 dark:text-zinc-500"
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
              <h3 className="mb-2 text-lg font-semibold text-zinc-800 dark:text-zinc-200">
                Chọn một cuộc trò chuyện
              </h3>
              <p className="text-sm text-zinc-500">
                Chọn một cuộc trò chuyện từ danh sách bên trên để bắt đầu nhắn tin
              </p>
            </div>
          </div>
        )}

        <footer className="border-t border-zinc-200 bg-zinc-50 px-4 py-2 dark:border-zinc-800 dark:bg-zinc-950">
          <ChatFooter
            draft={draft}
            onDraftChange={handleDraftChange}
            onSend={handleSend}
            canSend={canSend}
            onAddFiles={handleAddFiles}
            onRemoveFile={handleRemovePreviewFile}
            previewFiles={previewFiles}
            isTyping={Object.keys(typingUsers).length > 0}
            isUploading={uploadingImages}
            typingUsers={Object.values(typingUsers).map((u) => u.fullName)}
            focusTrigger={focusTrigger}
          />
        </footer>
      </div>

      {/* Seller Info Panel */}
      <div className="hidden xl:block">
        <div className="sticky top-4 h-fit overflow-hidden rounded-2xl bg-zinc-50 dark:bg-zinc-950">
          {displaySellerInfo ? (
            <SellerInfoPanel
              username={
                selectedConversationData?.username || displaySellerInfo.username
              }
              avatar={selectedConversationData?.avatar || displaySellerInfo.listings[0]?.thumbnailUrl}
              userId={selectedConversationData?.userId}
              isFollowing={isFollowing}
              isLoading={followLoading}
              isPanelLoading={false}
              onFollowToggle={handleFollowToggle}
              joinDate={displaySellerInfo.joinDate}
              trustScore={displaySellerInfo.trustScore}
              stats={displaySellerInfo.stats}
              listings={displaySellerInfo.listings}
              meetLocation={displaySellerInfo.meetLocation}
              sharedImages={displaySellerInfo.sharedImages}
              notes={displaySellerInfo.notes}
            />
          ) : (
            <SellerInfoPanel
              username={selectedConversationData?.username || "Người dùng"}
              avatar={selectedConversationData?.avatar}
              userId={selectedConversationData?.userId}
              isFollowing={isFollowing}
              isLoading={followLoading}
              isPanelLoading={sellerLoading}
              onFollowToggle={handleFollowToggle}
              joinDate=""
              trustScore=""
              stats={{ exchanges: 0, posts: 0, responseRate: "", responseTime: "" }}
              listings={[]}
              meetLocation={{ name: "", address: "" }}
              sharedImages={[]}
              notes={[]}
            />
          )}
        </div>
      </div>
    </section>
  );
}
