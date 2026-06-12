import { useState, useRef, useEffect, useCallback } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Search,
  Phone,
  MoreVertical,
  SendHorizonal,
  Smile,
  X,
  Video as VideoIcon,
  Paperclip,
} from "lucide-react";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import { toast } from "sonner";
import adminConversationAPI from "@/api/admin/adminConversationAPI";
import adminMessageAPI from "@/api/admin/adminMessageAPI";
import type { ConversationResponse } from "@/api/admin/adminConversationAPI";
import { useAppSelector, useAppDispatch } from "@/store/index";
import { setTokens } from "@/store/slices/authSlice";
import { Client, type Message } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import axios from "axios";
import { API_BASE_URL } from "@/constants";

type AdminChatMessage = {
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
  conversationId?: number;
};

type MediaItem = { url: string; type: "image" | "video" };

type PreviewFile = {
  file: File;
  url: string;
  type: "image" | "video" | "document";
};

type WsMessageResponse = {
  messageId: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  senderAvatar: string | null;
  content: string | null;
  messageType: string | null;
  attachments: Array<{
    attachmentId: number | null;
    mediaType: string;
    objectKey: string;
    url: string;
    mimeType: string;
    fileSize: number;
  }> | null;
  createdAt: string;
};

export function AdminResponseChat() {
  const currentUser = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const [conversations, setConversations] = useState<ConversationResponse[]>(
    [],
  );
  const [selectedConversation, setSelectedConversation] = useState<
    number | null
  >(null);
  const [messages, setMessages] = useState<AdminChatMessage[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [draft, setDraft] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [previewFiles, setPreviewFiles] = useState<PreviewFile[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [searchText, setSearchText] = useState("");

  const previewUrlsRef = useRef<string[]>([]);
  const emojiRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const wsClientRef = useRef<Client | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedConversationRef = useRef<number | null>(null);
  const currentUserRef = useRef(currentUser);
  const messagesRef = useRef<AdminChatMessage[]>([]);
  const [lightbox, setLightbox] = useState<{
    items: MediaItem[];
    index: number;
  } | null>(null);

  const openLightbox = (items: MediaItem[], index: number) =>
    setLightbox({ items, index });
  const closeLightbox = () => setLightbox(null);

  // Keep refs updated
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  useEffect(() => {
    selectedConversationRef.current = selectedConversation;
  }, [selectedConversation]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Refresh token helper - không logout khi thất bại
  const refreshToken = useCallback(async (): Promise<string | null> => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/refresh-token`,
        {},
        { withCredentials: true },
      );
      const newToken = response.data?.data?.[0]?.accessToken;
      const user = response.data?.data?.[0]?.user;
      if (newToken && user) {
        dispatch(setTokens({ accessToken: newToken, user }));
        return newToken;
      }
      return null;
    } catch (error) {
      console.warn("[Admin] Refresh token failed:", error);
      // Không logout, chỉ trả về null
      return null;
    }
  }, [dispatch]);

  // Ref để lưu callback, tránh reconnection khi callback thay đổi
  const handleIncomingMessageRef = useRef<
    (wsMessage: WsMessageResponse) => void
  >(() => {});

  // Cập nhật ref mỗi khi callback thay đổi
  useEffect(() => {
    handleIncomingMessageRef.current = (wsMessage: WsMessageResponse) => {
      const userId = currentUserRef.current?.userId;
      const selectedConvId = selectedConversationRef.current;

      console.log("[Admin] WS Message received:", {
        wsConversationId: wsMessage.conversationId,
        selectedConvId,
        selectedConversation,
        userId,
        senderId: wsMessage.senderId,
      });

      const newMessage: AdminChatMessage = {
        id: wsMessage.messageId,
        conversationId: wsMessage.conversationId,
        sender:
          wsMessage.senderId === userId ? ("me" as const) : ("them" as const),
        content: wsMessage.content || undefined,
        images:
          wsMessage.attachments
            ?.filter((a) => a.mimeType?.startsWith("image/"))
            .map((a) => a.url) || undefined,
        videos:
          wsMessage.attachments
            ?.filter((a) => a.mimeType?.startsWith("video/"))
            .map((a) => a.url) || undefined,
        time: new Date(wsMessage.createdAt).toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        senderName: wsMessage.senderName,
        senderAvatar: wsMessage.senderAvatar || undefined,
        messageType: wsMessage.messageType || undefined,
      };

      // Cập nhật messages nếu đang xem conversation này
      if (selectedConvId && wsMessage.conversationId === selectedConvId) {
        console.log("[Admin] Adding message to current chat:", newMessage.id);
        setMessages((prev) => [...prev, newMessage]);
      } else {
        console.log(
          "[Admin] Message is for different conversation, not adding to view",
        );
      }

      // Refresh conversations list để cập nhật last message
      fetchConversations();
    };
  }, [selectedConversation]);

  // Fetch conversations
  const fetchConversations = async () => {
    try {
      const res = await adminConversationAPI.getMyConversations(0, 50);
      if (res.status.code === "200" && res.data) {
        setConversations(res.data);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách cuộc trò chuyện:", error);
    } finally {
      setLoadingConversations(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Connect WebSocket - Khởi tạo khi mount
  useEffect(() => {
    const connectWebSocket = async () => {
      // Refresh token trước khi kết nối
      let token = await refreshToken();
      if (!token) {
        token = localStorage.getItem("accessToken");
      }

      // Kiểm tra token có hợp lệ không
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          if (payload.exp * 1000 < Date.now()) {
            token = await refreshToken();
          }
        } catch {
          token = await refreshToken();
        }
      }

      if (!token) {
        console.error("[Admin WS] No valid token");
        return;
      }

      // WebSocket URL không có /api prefix
      const wsUrl = `${import.meta.env.VITE_API_URL || "http://62.171.174.204:8000"}/ws`;

      const client = new Client({
        webSocketFactory: () => new SockJS(wsUrl),
        connectHeaders: {
          Authorization: `Bearer ${token}`,
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,

        onConnect: () => {
          console.log("[Admin WS] Connected");

          // Subscribe to all admin messages - nhận tất cả tin nhắn admin gửi
          client.subscribe("/topic/admin/messages", (message: Message) => {
            try {
              const wsMessage: WsMessageResponse = JSON.parse(message.body);
              console.log("[Admin WS] Received admin message:", wsMessage);
              handleIncomingMessageRef.current(wsMessage);
            } catch (e) {
              console.error("[Admin WS] Parse error:", e);
            }
          });
        },

        onDisconnect: () => {
          console.log("[Admin WS] Disconnected");
        },

        onStompError: (frame) => {
          console.error("[Admin WS] STOMP error:", frame.body);
        },

        onWebSocketError: (event) => {
          console.error("[Admin WS] WebSocket error:", event);
        },
      });

      client.activate();
      wsClientRef.current = client;
    };

    connectWebSocket();

    return () => {
      if (wsClientRef.current) {
        wsClientRef.current.deactivate();
        wsClientRef.current = null;
      }
    };
  }, [refreshToken]);

  // Fetch messages for selected conversation
  const fetchMessages = useCallback(
    async (conversationId: number) => {
      setLoadingMessages(true);
      try {
        const res = await adminConversationAPI.getMessages(
          conversationId,
          0,
          100,
        );
        if (res.status.code === "200" && res.data) {
          const mapped: AdminChatMessage[] = res.data.map((msg) => ({
            id: msg.messageId,
            sender:
              msg.senderId === currentUser?.userId
                ? ("me" as const)
                : ("them" as const),
            content: msg.content || undefined,
            images:
              msg.attachments
                ?.filter((a) => a.mimeType?.startsWith("image/"))
                .map((a) => a.url) || undefined,
            videos:
              msg.attachments
                ?.filter((a) => a.mimeType?.startsWith("video/"))
                .map((a) => a.url) || undefined,
            time: new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            senderName: msg.senderName,
            senderAvatar: msg.senderAvatar || undefined,
            messageType: msg.messageType || undefined,
          }));
          setMessages(mapped.reverse());
        }
      } catch (error) {
        console.error("Lỗi khi tải tin nhắn:", error);
        toast.error("Không thể tải tin nhắn");
      } finally {
        setLoadingMessages(false);
      }
    },
    [currentUser?.userId],
  );

  const handleSelectConversation = (conversationId: number) => {
    clearPreviewFiles();
    setSelectedConversation(conversationId);
    setMessages([]);
    setDraft("");
    setShowEmoji(false);
    fetchMessages(conversationId);
  };

  const getOtherParticipant = (conv: ConversationResponse) => {
    return conv.participants?.[0] || conv.creator;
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
    previewFiles.forEach((file) => URL.revokeObjectURL(file.url));
    previewUrlsRef.current = [];
    setPreviewFiles([]);
  };

  // Send typing notification
  const sendTyping = useCallback(
    (isTyping: boolean) => {
      if (!wsClientRef.current?.connected || !selectedConversation) return;

      wsClientRef.current.publish({
        destination: `/app/admin.chat.typing/${selectedConversation}`,
        body: JSON.stringify({ isTyping }),
      });
    },
    [selectedConversation],
  );

  // Handle typing input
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

  const handleSendText = useCallback(() => {
    if (!draft.trim() || !selectedConversation) return;

    const text = draft.trim();
    setDraft("");

    if (wsClientRef.current?.connected) {
      wsClientRef.current.publish({
        destination: `/app/admin.chat.send/${selectedConversation}`,
        body: JSON.stringify({
          conversationId: selectedConversation,
          messageType: "TEXT",
          content: text,
          attachments: [],
        }),
      });
    } else {
      // Fallback to REST API
      adminConversationAPI
        .sendMessage(selectedConversation, {
          messageType: "TEXT",
          content: text,
        })
        .catch((error) => {
          console.error("Lỗi khi gửi tin nhắn:", error);
          toast.error("Không thể gửi tin nhắn");
        });
    }
  }, [draft, selectedConversation]);

  // Send files via REST API
  const handleSendFiles = useCallback(async () => {
    if (previewFiles.length === 0 || !selectedConversation) return;

    setUploadingImages(true);
    const filesToUpload = [...previewFiles];
    const tempId = Date.now();

    const imageUrls = filesToUpload
      .filter((img) => img.file.type.startsWith("image/"))
      .map((img) => img.url);
    const videoUrls = filesToUpload
      .filter((img) => img.file.type.startsWith("video/"))
      .map((img) => img.url);

    setMessages((prev) => [
      ...prev,
      {
        id: tempId,
        sender: "me" as const,
        images: imageUrls.length ? imageUrls : undefined,
        videos: videoUrls.length ? videoUrls : undefined,
        time: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        messageType: "FILE",
        isUploading: true,
      },
    ]);

    setPreviewFiles([]);

    try {
      const uploadedAttachments: Array<{
        objectKey: string;
        fileName: string;
        mimeType: string;
        fileSize: number;
      }> = [];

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

        const presignedRes = await adminMessageAPI.getPresignedUrl(
          file.name,
          mimeType,
          type,
        );
        const presignedData = presignedRes.data?.[0];

        if (!presignedData) continue;

        // Upload directly to MinIO via presigned URL
        await adminMessageAPI.uploadToPresignedUrl(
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

      await adminConversationAPI.sendMessage(selectedConversation, {
        messageType: "FILE",
        attachments: uploadedAttachments,
      });

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === tempId ? { ...msg, isUploading: false } : msg,
        ),
      );
      toast.success("Đã gửi file");
    } catch (error) {
      console.error("Lỗi khi gửi file:", error);
      toast.error("Không thể gửi file");
      setMessages((prev) => prev.filter((msg) => msg.id !== tempId));
    } finally {
      setUploadingImages(false);
    }
  }, [previewFiles, selectedConversation]);

  // Send handler
  const handleSend = useCallback(() => {
    if (previewFiles.length > 0) {
      handleSendFiles();
    }
    if (draft.trim()) {
      handleSendText();
    }
    setShowEmoji(false);
  }, [draft, previewFiles, handleSendText, handleSendFiles]);

  const handleEmojiSelect = (emoji: { native: string }) => {
    setDraft((prev) => prev + emoji.native);
  };

  // Handle file selection
  const handleAddFiles = (files: FileList, type: "image" | "video") => {
    const newFiles: PreviewFile[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const url = URL.createObjectURL(file);
      previewUrlsRef.current.push(url);
      newFiles.push({ file, url, type });
    }
    setPreviewFiles((prev) => [...prev, ...newFiles]);
  };

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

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

  const filteredConversations = conversations.filter((conv) => {
    const participant = getOtherParticipant(conv);
    return participant.fullName
      .toLowerCase()
      .includes(searchText.toLowerCase());
  });

  const selectedConvData = conversations.find(
    (c) => c.conversationId === selectedConversation,
  );
  const selectedParticipant = selectedConvData
    ? getOtherParticipant(selectedConvData)
    : null;

  const canSend = draft.trim().length > 0 || previewFiles.length > 0;

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] gap-4">
      {/* Conversation List - Horizontal Scrollable */}
      <div className="border-b border-zinc-200 bg-zinc-50 px-4 pt-3 dark:border-zinc-800 dark:bg-zinc-950 rounded-t-xl">
        {/* Header row: title + search */}
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="shrink-0 text-base font-semibold text-zinc-900 dark:text-zinc-100">
            Tin nhắn
          </h2>
          <div className="relative flex flex-1 justify-center">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white py-1.5 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
        </div>

        {/* Horizontal scrollable conversation list */}
        <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
          {loadingConversations ? (
            <div className="flex gap-3">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="flex shrink-0 flex-col items-center gap-1.5 px-3 py-2"
                >
                  <div className="relative">
                    <div className="size-11 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />
                    <div className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-zinc-400 dark:border-zinc-950 dark:bg-zinc-700" />
                  </div>
                  <div className="h-2.5 w-12 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                </div>
              ))}
            </div>
          ) : filteredConversations.length === 0 ? (
            <p className="py-2 text-xs text-zinc-500 dark:text-zinc-500">
              Chưa có cuộc trò chuyện nào
            </p>
          ) : (
            filteredConversations.map((conv) => {
              const user = getOtherParticipant(conv);
              return (
                <button
                  key={conv.conversationId}
                  onClick={() => handleSelectConversation(conv.conversationId)}
                  className={`flex shrink-0 flex-col items-center gap-1.5 rounded-xl px-3 py-2 transition-colors ${
                    selectedConversation === conv.conversationId
                      ? "bg-orange-100 dark:bg-orange-500/20"
                      : "hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60"
                  }`}
                >
                  <div className="relative">
                    <Avatar className="size-11 bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                      <AvatarImage src={user.avatarUrl || undefined} />
                      <AvatarFallback className="text-xs">
                        {user.fullName.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    {user.isOnline && (
                      <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-zinc-50 bg-green-500 dark:border-zinc-950" />
                    )}
                  </div>

                  <span
                    className={`max-w-[60px] truncate text-[11px] ${
                      selectedConversation === conv.conversationId
                        ? "font-semibold text-orange-600 dark:text-orange-400"
                        : "text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    {user.fullName.split(" ")[0]}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {selectedConversation && selectedParticipant ? (
          <>
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <Avatar className="size-10 bg-zinc-100 dark:bg-zinc-800">
                  <AvatarImage
                    src={selectedParticipant.avatarUrl || undefined}
                  />
                  <AvatarFallback className="bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
                    {selectedParticipant.fullName.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                    {selectedParticipant.fullName}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {selectedParticipant.isOnline
                      ? "Đang hoạt động"
                      : "Offline"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="rounded-full p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200">
                  <Phone className="size-5" />
                </button>
                <button className="rounded-full p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200">
                  <VideoIcon className="size-5" />
                </button>
                <button className="rounded-full p-2 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200">
                  <MoreVertical className="size-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div
              ref={chatContainerRef}
              className="no-scrollbar flex-1 overflow-y-auto p-4"
            >
              {loadingMessages ? (
                <div className="flex items-center justify-center h-full">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <p className="text-zinc-500 dark:text-zinc-400">
                    Chưa có tin nhắn nào
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => {
                    const isMe = message.sender === "me";
                    const initials = message.senderName
                      ? message.senderName
                          .split(" ")
                          .map((w) => w[0])
                          .slice(-2)
                          .join("")
                          .toUpperCase()
                      : "?";

                    const allMedia: MediaItem[] = [
                      ...(message.images?.map((url) => ({
                        url,
                        type: "image" as const,
                      })) || []),
                      ...(message.videos?.map((url) => ({
                        url,
                        type: "video" as const,
                      })) || []),
                    ];
                    const total = allMedia.length;
                    const hasText = !!message.content;
                    const hasMedia = total > 0;

                    return (
                      <div
                        key={message.id}
                        className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`flex max-w-[78%] items-end gap-2 ${isMe ? "flex-row-reverse" : ""}`}
                        >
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
                              <div
                                className={[
                                  "rounded-2xl px-4 py-2.5 text-sm leading-6",
                                  isMe
                                    ? "rounded-br-md bg-orange-500 text-white"
                                    : "rounded-bl-md border border-zinc-200 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100",
                                ].join(" ")}
                              >
                                <p>{message.content}</p>
                              </div>
                            )}

                            {hasMedia && (
                              <div
                                className={[
                                  "overflow-hidden rounded-2xl p-1",
                                  isMe
                                    ? "rounded-br-md bg-orange-500"
                                    : "rounded-bl-md border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800",
                                ].join(" ")}
                              >
                                <div
                                  className={[
                                    "grid gap-0.5",
                                    total === 1 ? "grid-cols-1" : "grid-cols-2",
                                  ].join(" ")}
                                >
                                  {allMedia.map((media, index) => {
                                    const isFullWidth =
                                      total === 1 ||
                                      (total === 3 && index === 0) ||
                                      (total === 5 && index === 0);
                                    const sizeClass = [
                                      isFullWidth ? "col-span-2" : "",
                                      total === 1 ? "h-48 w-64 max-w-full" : "",
                                      total === 2 ? "h-44 w-full" : "",
                                      total === 3 && index === 0
                                        ? "h-48 w-full"
                                        : "",
                                      total === 3 && index !== 0
                                        ? "h-40 w-full"
                                        : "",
                                      total === 4 ? "h-36 w-full" : "",
                                      total >= 5 ? "h-32 w-full" : "",
                                    ]
                                      .filter(Boolean)
                                      .join(" ");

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
                                          <div className="absolute inset-0 bg-black/30" />
                                          <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                                          {media.type === "video" && (
                                            <div className="absolute inset-0 flex items-center justify-center">
                                              <div className="flex size-10 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm">
                                                <svg
                                                  className="size-5 fill-white"
                                                  viewBox="0 0 24 24"
                                                >
                                                  <path d="M8 5v14l11-7z" />
                                                </svg>
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    }

                                    return media.type === "image" ? (
                                      <img
                                        key={index}
                                        src={media.url}
                                        alt=""
                                        className={`rounded-md object-cover cursor-pointer hover:opacity-90 transition-opacity ${sizeClass}`}
                                        onClick={() =>
                                          openLightbox(allMedia, index)
                                        }
                                      />
                                    ) : (
                                      <div
                                        key={index}
                                        className={`relative cursor-pointer rounded-md overflow-hidden ${sizeClass}`}
                                        onClick={() =>
                                          openLightbox(allMedia, index)
                                        }
                                      >
                                        <video
                                          src={media.url}
                                          preload="metadata"
                                          className="size-full object-cover pointer-events-none"
                                        />
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/20 transition">
                                          <div className="flex size-10 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm">
                                            <svg
                                              className="size-5 fill-white"
                                              viewBox="0 0 24 24"
                                            >
                                              <path d="M8 5v14l11-7z" />
                                            </svg>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

                            <p
                              className={`text-xs text-zinc-500 dark:text-zinc-400 ${isMe ? "text-right" : ""}`}
                            >
                              {message.time}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Chat Footer */}
            <div className="border-t border-zinc-200 p-4 dark:border-zinc-800">
              {/* Preview files */}
              {previewFiles.length > 0 && (
                <div className="mb-2 flex gap-2 overflow-x-auto">
                  {previewFiles.map((item, index) => (
                    <div
                      key={item.url}
                      className="relative w-20 shrink-0 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800"
                    >
                      {item.type === "image" && (
                        <img
                          src={item.url}
                          alt=""
                          className="h-16 w-full rounded object-cover"
                        />
                      )}
                      {item.type === "video" && (
                        <video
                          src={item.url}
                          className="h-16 w-full rounded object-cover"
                        />
                      )}
                      <button
                        onClick={() => handleRemovePreviewFile(index)}
                        className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-400"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Emoji picker */}
              {showEmoji && (
                <div
                  ref={emojiRef}
                  className="absolute bottom-20 left-145 z-50 top-105"
                >
                  <Picker
                    data={data}
                    onEmojiSelect={handleEmojiSelect}
                    theme="auto"
                    locale="vi"
                    previewPosition="none"
                    skinTonePosition="none"
                  />
                </div>
              )}

              {/* Input row */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowEmoji(!showEmoji)}
                  className="flex size-10 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-500 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:border-orange-500 dark:hover:bg-zinc-700"
                >
                  <Smile className="size-5" />
                </button>

                <label className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-500 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:border-orange-500 dark:hover:bg-zinc-700">
                  <Paperclip className="size-5" />
                  <input
                    type="file"
                    accept="image/*,video/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) {
                        const files = Array.from(e.target.files);
                        files.forEach((file) => {
                          const type = file.type.startsWith("image/")
                            ? "image"
                            : "video";
                          const dataTransfer = new DataTransfer();
                          dataTransfer.items.add(file);
                          handleAddFiles(dataTransfer.files, type);
                        });
                        e.target.value = "";
                      }
                    }}
                  />
                </label>

                <div className="relative flex-1">
                  <input
                    value={draft}
                    onChange={(e) => handleDraftChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Nhập tin nhắn..."
                    className="w-full rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  />
                </div>

                <button
                  onClick={handleSend}
                  disabled={!canSend || uploadingImages}
                  className={`flex size-10 items-center justify-center rounded-full transition-colors ${
                    canSend && !uploadingImages
                      ? "bg-rose-600 text-white hover:bg-rose-700"
                      : "cursor-not-allowed bg-zinc-200 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-600"
                  }`}
                >
                  <SendHorizonal className="size-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center">
            <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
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
            <h3 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Chọn cuộc trò chuyện
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Chọn một cuộc trò chuyện từ danh sách bên trên
            </p>
          </div>
        )}
      </div>
      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={closeLightbox}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="size-4" />
          </button>

          {lightbox.items.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox(
                    (prev) =>
                      prev && {
                        ...prev,
                        index:
                          (prev.index - 1 + prev.items.length) %
                          prev.items.length,
                      },
                  );
                }}
                className="absolute left-4 flex size-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 text-lg"
              >
                ‹
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox(
                    (prev) =>
                      prev && {
                        ...prev,
                        index: (prev.index + 1) % prev.items.length,
                      },
                  );
                }}
                className="absolute right-4 flex size-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 text-lg"
              >
                ›
              </button>
            </>
          )}

          {/* Container giới hạn kích thước */}
          <div
            className="relative w-[480px] max-w-[80vw] max-h-[60vh] rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {lightbox.items[lightbox.index].type === "image" ? (
              <img
                src={lightbox.items[lightbox.index].url}
                alt=""
                className="w-full h-full object-contain max-h-[60vh]"
              />
            ) : (
              <video
                src={lightbox.items[lightbox.index].url}
                controls
                autoPlay
                className="w-full max-h-[60vh]"
              />
            )}
          </div>

          {lightbox.items.length > 1 && (
            <div className="absolute bottom-4 text-xs text-white/60">
              {lightbox.index + 1} / {lightbox.items.length}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
