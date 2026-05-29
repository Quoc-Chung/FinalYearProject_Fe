import { useState, useRef, useEffect, useCallback } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LeftSidebar } from "@/components/layout/left-sidebar-client";
import { SendHorizonal, Smile, Paperclip, X, HelpCircle, MessageSquare, Shield, Clock, Phone, Mail } from "lucide-react";
import Picker from "@emoji-mart/react";
import data from "@emoji-mart/data";
import { toast } from "sonner";
import conversationAPI from "@/api/conversation/conversationAPI";
import messageAPI from "@/api/message/messageAPI";
import { useAppSelector, useAppDispatch } from "@/store/index";
import { setTokens } from "@/store/slices/authSlice";
import { Client, type Message } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import axios from "axios";
import { API_BASE_URL } from "@/constants";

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
  conversationId?: number;
};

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

export function ChatWithAdminPage() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.auth.user);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [previewFiles, setPreviewFiles] = useState<PreviewFile[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const previewUrlsRef = useRef<string[]>([]);
  const emojiRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const wsClientRef = useRef<Client | null>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentUserRef = useRef(currentUser);
  const conversationIdRef = useRef<number | null>(null);

  // Keep refs updated
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  // Refresh token helper - không đăng xuất khi thất bại, chỉ trả về null
  const refreshToken = useCallback(async (): Promise<string | null> => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/refresh-token`,
        {},
        { withCredentials: true }
      );
      const newToken = response.data?.data?.[0]?.accessToken;
      const user = response.data?.data?.[0]?.user;
      if (newToken && user) {
        dispatch(setTokens({ accessToken: newToken, user }));
        return newToken;
      }
      return null;
    } catch (error) {
      console.warn("[Auth] Refresh token failed:", error);
      // Không đăng xuất, chỉ trả về null để fallback sang token cũ
      return null;
    }
  }, [dispatch]);

  // Handle incoming message
  const handleIncomingMessage = useCallback((wsMessage: WsMessageResponse) => {
    const userId = currentUserRef.current?.userId;
    const convId = conversationIdRef.current;

    // Don't add if it's our own message
    if (wsMessage.senderId === userId) return;

    // Only add if it's for the current conversation
    if (wsMessage.conversationId !== convId) return;

    const images = wsMessage.attachments
      ?.filter((a) => a.mimeType?.startsWith("image/"))
      .map((a) => a.url) || [];
    const videos = wsMessage.attachments
      ?.filter((a) => a.mimeType?.startsWith("video/"))
      .map((a) => a.url) || [];

    setMessages((prev) => [
      ...prev,
      {
        id: wsMessage.messageId,
        sender: "them" as const,
        content: wsMessage.content || undefined,
        images: images.length > 0 ? images : undefined,
        videos: videos.length > 0 ? videos : undefined,
        time: new Date(wsMessage.createdAt).toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        senderName: wsMessage.senderName,
        senderAvatar: wsMessage.senderAvatar || undefined,
        messageType: wsMessage.messageType || undefined,
        conversationId: wsMessage.conversationId,
      },
    ]);
  }, []);

  // Connect WebSocket
  const connectWebSocket = useCallback(async (convId: number) => {
    // Disconnect existing client
    if (wsClientRef.current) {
      wsClientRef.current.deactivate();
      wsClientRef.current = null;
    }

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
      console.error("[User WS] No valid token");
      return;
    }

    // WebSocket URL không có /api prefix
    const wsUrl = `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/ws`;
    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      onConnect: () => {
        console.log("[User WS] Connected");

        // Subscribe to conversation topic
        client.subscribe(
          `/topic/conversation.${convId}`,
          (message: Message) => {
            try {
              const wsMessage: WsMessageResponse = JSON.parse(message.body);
              handleIncomingMessage(wsMessage);
            } catch (e) {
              console.error("[User WS] Parse error:", e);
            }
          }
        );

        // Subscribe to typing events
        client.subscribe(
          `/topic/conversation.${convId}.typing`,
          (message: Message) => {
            try {
              const event = JSON.parse(message.body);
              console.log("[User WS] Typing event:", event);
            } catch (e) {
              console.error("[User WS] Parse typing error:", e);
            }
          }
        );
      },

      onDisconnect: () => {
        console.log("[User WS] Disconnected");
      },

      onStompError: (frame) => {
        console.error("[User WS] STOMP error:", frame.body);
      },

      onWebSocketError: (event) => {
        console.error("[User WS] WebSocket error:", event);
      },
    });

    client.activate();
    wsClientRef.current = client;
  }, [refreshToken, handleIncomingMessage]);

  // Initialize conversation with admin
  useEffect(() => {
    const initConversation = async () => {
      setLoading(true);
      try {
        const res = await conversationAPI.createWithAdmin();
        if (res.status.code === "200" && res.data) {
          const convData = Array.isArray(res.data) ? res.data[0] : res.data;
          if (convData && convData.conversationId) {
            setConversationId(convData.conversationId);
          }
        }
      } catch (error) {
        console.error("Lỗi khi khởi tạo cuộc trò chuyện:", error);
        toast.error("Không thể kết nối với admin");
      } finally {
        setLoading(false);
      }
    };

    if (currentUser?.userId) {
      initConversation();
    }
  }, [currentUser?.userId]);

  // Connect WebSocket when conversationId is available
  useEffect(() => {
    if (conversationId) {
      connectWebSocket(conversationId);
    }

    return () => {
      if (wsClientRef.current) {
        wsClientRef.current.deactivate();
        wsClientRef.current = null;
      }
    };
  }, [conversationId, connectWebSocket]);

  // Fetch messages
  const fetchMessages = useCallback(async (convId: number) => {
    try {
      const res = await conversationAPI.getMessages(convId, 0, 100);
      if (res.status.code === "200" && res.data) {
        const mapped: ChatMessage[] = res.data.map((msg: any) => ({
          id: msg.messageId,
          sender:
            msg.senderId === currentUser?.userId ? ("me" as const) : ("them" as const),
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
      toast.error("Không thể tải tin nhắn");
    }
  }, [currentUser?.userId]);

  useEffect(() => {
    if (conversationId) {
      fetchMessages(conversationId);
    }
  }, [conversationId, fetchMessages]);

  // Scroll to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Click outside emoji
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

  // Add files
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

  // Remove preview file
  const handleRemovePreviewFile = (index: number) => {
    setPreviewFiles((prev) => {
      const newFiles = [...prev];
      const removedFile = newFiles[index];
      if (removedFile) {
        URL.revokeObjectURL(removedFile.url);
        previewUrlsRef.current = previewUrlsRef.current.filter((url) => url !== removedFile.url);
      }
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  // Send typing notification
  const sendTyping = useCallback((isTyping: boolean) => {
    if (!wsClientRef.current?.connected || !conversationId) return;

    wsClientRef.current.publish({
      destination: `/app/chat.typing/${conversationId}`,
      body: JSON.stringify({ isTyping }),
    });
  }, [conversationId]);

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

  // Send text message
  const handleSendText = useCallback(() => {
    if (!draft.trim() || !conversationId) return;

    const tempId = Date.now();
    setMessages((prev) => [
      ...prev,
      {
        id: tempId,
        sender: "me" as const,
        content: draft.trim(),
        time: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setDraft("");

    if (wsClientRef.current?.connected) {
      wsClientRef.current.publish({
        destination: `/app/chat.send/${conversationId}`,
        body: JSON.stringify({
          conversationId,
          messageType: "TEXT",
          content: draft.trim(),
          attachments: [],
        }),
      });
    } else {
      // Fallback to REST API
      conversationAPI.sendMessage(conversationId, {
        messageType: "TEXT",
        content: draft.trim(),
      }).catch((error) => {
        console.error("Lỗi khi gửi tin nhắn:", error);
        toast.error("Không thể gửi tin nhắn");
        setMessages((prev) => prev.filter((msg) => msg.id !== tempId));
      });
    }
  }, [draft, conversationId]);

  // Send files
  const handleSendFiles = useCallback(async () => {
    if (previewFiles.length === 0 || !conversationId) return;

    setUploadingImages(true);
    const filesToUpload = [...previewFiles];
    const tempId = Date.now();

    const imageUrls = filesToUpload.filter((img) => img.file.type.startsWith("image/")).map((img) => img.url);
    const videoUrls = filesToUpload.filter((img) => img.file.type.startsWith("video/")).map((img) => img.url);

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
      const uploadedAttachments: Array<{ objectKey: string; fileName: string; mimeType: string; fileSize: number }> = [];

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

        const presignedRes = await messageAPI.getPresignedUrl(file.name, mimeType, type);
        const presignedData = presignedRes.data?.[0];

        if (!presignedData) continue;

        await messageAPI.uploadToPresignedUrl(presignedData.presignedUrl, file, mimeType);

        uploadedAttachments.push({
          objectKey: presignedData.objectKey,
          fileName: file.name,
          mimeType,
          fileSize: file.size,
        });
      }

      await conversationAPI.sendMessage(conversationId, {
        messageType: "FILE",
        attachments: uploadedAttachments,
      });

      setMessages((prev) => prev.map((msg) => (msg.id === tempId ? { ...msg, isUploading: false } : msg)));
      toast.success("Đã gửi file");
    } catch (error) {
      console.error("Lỗi khi gửi file:", error);
      toast.error("Không thể gửi file");
      setMessages((prev) => prev.filter((msg) => msg.id !== tempId));
    } finally {
      setUploadingImages(false);
    }
  }, [previewFiles, conversationId]);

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

  // Emoji select
  const handleEmojiSelect = (emoji: { native: string }) => {
    setDraft((prev) => prev + emoji.native);
  };

  const canSend = draft.trim().length > 0 || previewFiles.length > 0;

  return (
    <main className="mx-auto flex w-full max-w-375 gap-1 px-4 py-4">
      <LeftSidebar height="max-h-[calc(100vh-6rem)]" />

      <section className="grid h-[85vh] flex-1 grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Chat container */}
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
            <Avatar className="size-10 bg-zinc-200 dark:bg-zinc-800">
              <AvatarFallback className="bg-zinc-800 text-white font-semibold dark:bg-zinc-700">Admin</AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-medium text-zinc-900 dark:text-zinc-100">Hỗ trợ Admin</h3>
              <p className="text-xs text-green-600 dark:text-green-500">Đang hoạt động</p>
            </div>
          </div>

          {/* Messages */}
          <div ref={chatContainerRef} className="no-scrollbar min-h-0 max-h-[69vh] flex-1 overflow-y-auto bg-zinc-50 px-4 dark:bg-zinc-900">
            {loading ? (
              <div className="flex h-full items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-orange-500 border-t-transparent dark:border-orange-500 dark:border-t-transparent" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <svg className="size-8 text-zinc-400 dark:text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h3 className="mb-2 text-lg font-semibold text-zinc-800 dark:text-zinc-200">Bắt đầu cuộc trò chuyện</h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Gửi tin nhắn cho đội ngũ hỗ trợ của chúng tôi
                </p>
              </div>
            ) : (
              <div className="space-y-4 py-4">
                {messages.map((message) => {
                  const isMe = message.sender === "me";

                  return (
                    <div key={message.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                      <div className={`flex max-w-[70%] ${isMe ? "items-end" : "items-start"} gap-2`}>
                        {!isMe && (
                          <Avatar className="size-8">
                            <AvatarFallback className="bg-zinc-800 text-white text-xs dark:bg-zinc-700">Admin</AvatarFallback>
                          </Avatar>
                        )}
                        <div className="flex flex-col gap-1">
                          {message.content && (
                            <div
                              className={`rounded-2xl px-4 py-2.5 text-sm ${
                                isMe
                                  ? "rounded-br-md border border-zinc-200 bg-zinc-800 text-zinc-100 dark:bg-zinc-700 dark:border-zinc-600"
                                  : "rounded-bl-md border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                              }`}
                            >
                              <p>{message.content}</p>
                            </div>
                          )}
                          {(message.images || message.videos) && (
                            <div
                              className={`grid gap-1 ${
                                ((message.images?.length || 0) + (message.videos?.length || 0)) === 1
                                  ? "grid-cols-1"
                                  : "grid-cols-2"
                              }`}
                            >
                              {message.images?.map((url, idx) => (
                                <img
                                  key={idx}
                                  src={url}
                                  alt=""
                                  className={`rounded-lg object-cover ${
                                    (message.images?.length || 0) === 1 ? "h-48 w-64" : "h-36 w-full"
                                  }`}
                                />
                              ))}
                              {message.videos?.map((url, idx) => (
                                <video
                                  key={idx}
                                  src={url}
                                  controls
                                  className={`rounded-lg object-cover ${
                                    (message.videos?.length || 0) === 1 ? "h-48 w-64" : "h-36 w-full"
                                  }`}
                                />
                              ))}
                            </div>
                          )}
                          <p className={`text-xs text-zinc-500 ${isMe ? "text-right" : ""}`}>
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

          {/* Footer */}
          <div className="border-t border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-100">
            {/* Preview files */}
            {previewFiles.length > 0 && (
              <div className="mb-2 flex gap-2 overflow-x-auto">
                {previewFiles.map((item, index) => (
                  <div key={item.url} className="relative w-20 shrink-0 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900">
                    {item.type === "image" && (
                      <img src={item.url} alt="" className="h-16 w-full rounded object-cover" />
                    )}
                    {item.type === "video" && (
                      <video src={item.url} className="h-16 w-full rounded object-cover" />
                    )}
                    <button
                      onClick={() => handleRemovePreviewFile(index)}
                      className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-500"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Emoji picker */}
            {showEmoji && (
              <div ref={emojiRef} className="absolute bottom-20 left-4 z-50">
                <Picker
                  data={data}
                  onEmojiSelect={handleEmojiSelect}
                  theme="light"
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
                className="flex size-10 items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-500 transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              >
                <Smile className="size-5" />
              </button>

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
                  className="w-full rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
              </div>

              <label className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-500 transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-200">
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
                        const type = file.type.startsWith("image/") ? "image" : "video";
                        const dataTransfer = new DataTransfer();
                        dataTransfer.items.add(file);
                        handleAddFiles(dataTransfer.files, type);
                      });
                      e.target.value = "";
                    }
                  }}
                />
              </label>

              <button
                onClick={handleSend}
                disabled={!canSend || uploadingImages}
                className={`flex size-10 items-center justify-center rounded-full transition-colors ${
                  canSend && !uploadingImages
                    ? "bg-orange-500 text-white hover:bg-orange-600"
                    : "cursor-not-allowed bg-zinc-200 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-600"
                }`}
              >
                <SendHorizonal className="size-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Info Panel */}
        <div className="hidden xl:block">
          <div className="sticky top-4 h-fit overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
            {/* Header */}
            <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-full text-pink-500/20 dark:text-pink-500/20">
                  <MessageSquare className="size-6 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Hỗ trợ Admin</h3>
                  <p className="text-xs text-green-600 dark:text-green-500">Trực tuyến 24/7</p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
              <h4 className="mb-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">Liên hệ nhanh</h4>
              <div className="space-y-2">
                <a
                  href="mailto:support@techcycle.com"
                  className="flex items-center gap-3 rounded-lg bg-zinc-50 p-3 transition-colors hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                >
                  <Mail className="size-4 text-orange-500" />
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">support@techcycle.com</span>
                </a>
                <a
                  href="tel:19001234"
                  className="flex items-center gap-3 rounded-lg bg-zinc-50 p-3 transition-colors hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                >
                  <Phone className="size-4 text-orange-500" />
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">1900 1234</span>
                </a>
              </div>
            </div>

            {/* Common Issues */}
            <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                <HelpCircle className="size-4 text-orange-500" />
                Câu hỏi thường gặp
              </h4>
              <div className="space-y-2">
                <button className="flex w-full items-center gap-2 rounded-lg bg-zinc-50 p-2 text-left text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200">
                  <Shield className="size-3 text-green-500" />
                  Báo cáo lừa đảo
                </button>
                <button className="flex w-full items-center gap-2 rounded-lg bg-zinc-50 p-2 text-left text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200">
                  <HelpCircle className="size-3 text-blue-500" />
                  Hướng dẫn sử dụng
                </button>
                <button className="flex w-full items-center gap-2 rounded-lg bg-zinc-50 p-2 text-left text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200">
                  <Clock className="size-3 text-yellow-500" />
                  Chính sách hoàn tiền
                </button>
                <button className="flex w-full items-center gap-2 rounded-lg bg-zinc-50 p-2 text-left text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200">
                  <MessageSquare className="size-3 text-purple-500" />
                  Khiếu nại bài đăng
                </button>
              </div>
            </div>

            {/* Working Hours */}
            <div className="p-4">
              <div className="space-y-2 text-sm">

              </div>
              <p className="mt-3 rounded-lg bg-pink-100 p-2 text-xs text-orange-700 dark:bg-pink-500/10 dark:text-orange-400">
                Hỗ trợ trực tuyến 24/7 qua chat
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
