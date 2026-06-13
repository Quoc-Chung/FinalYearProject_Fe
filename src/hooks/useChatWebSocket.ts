import { useEffect, useRef, useCallback, useState } from "react";
import { Client, type Message } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { toast } from "sonner";
import { store } from "@/store/store";
import { logout, setTokens } from "../store/slices/authSlice";
import axios from "axios";
import { API_BASE_URL, API_SOCKET_URL } from "../constants";

// ==================== TYPES ====================

export type MessageType = "TEXT" | "FILE";

// SEND MESSAGE
export interface AttachmentInfo {
  objectKey: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  durationSeconds?: number;
}
export interface ChatMessageRequest {
  conversationId: number;
  messageType: MessageType;
  content?: string;
  attachments?: AttachmentInfo[];
}

// RECEIVE MESSAGE
export interface AttachmentResponse {
  attachmentId: number | null;
  mediaType: string;
  objectKey: string;
  url: string;
  mimeType: string;
  fileSize: number;
  durationSeconds?: number;
}
export interface ChatMessageResponse {
  messageId: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  senderAvatar: string | null;
  content: string | null;
  messageType: string | null;
  attachmentUrl: string | null;
  attachments: AttachmentResponse[] | null;
  attachmentType: string | null;
  createdAt: string;
  readAt: string | null;
}

export interface TypingEvent {
  conversationId: number;
  userId: number;
  fullName: string;
  avatarUrl: string | null;
  isTyping: boolean;
}

export interface ReadReceiptEvent {
  conversationId: number;
  userId: number;
  fullName: string;
  avatarUrl: string | null;
  timestamp: number;
}

interface UseWebSocketOptions {
  conversationId: string | null;
  onMessageReceived: (message: ChatMessageResponse) => void;
  onTypingReceived: (event: TypingEvent) => void;
  onReadReceiptReceived: (event: ReadReceiptEvent) => void;
}

// ==================== HOOK ====================

export function useChatWebSocket({
  conversationId,
  onMessageReceived,
  onTypingReceived,
  onReadReceiptReceived,
}: UseWebSocketOptions) {
  const clientRef = useRef<Client | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  const getToken = useCallback(() => {
    // Ưu tiên lấy từ Redux store trước
    const state = store.getState();
    if (state.auth.accessToken) {
      return state.auth.accessToken;
    }
    // Fallback sang localStorage
    return localStorage.getItem("accessToken");
  }, []);

  const disconnect = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.deactivate();
      clientRef.current = null;
      setIsConnected(false);
      setIsConnecting(false);
    }
  }, []);

  const isRefreshingRef = useRef(false);

  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    if (isRefreshingRef.current) return null;
    isRefreshingRef.current = true;
    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/refresh-token`,
        {},
        { withCredentials: true },
      );
      const newToken = response.data?.data?.[0]?.accessToken;
      const user = response.data?.data?.[0]?.user;
      if (newToken && user) {
        store.dispatch(setTokens({ accessToken: newToken, user }));
        return newToken;
      }
      return null;
    } catch (error) {
      console.warn("[WS] Refresh token failed:", error);
      store.dispatch(logout());
      return null;
    } finally {
      isRefreshingRef.current = false;
    }
  }, []);

  const isAuthError = useCallback((frameBody?: string) => {
    const body = frameBody || "";
    return (
      body.includes("JWT expired") ||
      body.includes("Authentication failed") ||
      body.includes("WebSocket authentication failed")
    );
  }, []);

  const connect = useCallback(async () => {
    if (clientRef.current?.connected) return;
    if (!conversationId) return;

    setIsConnecting(true);
    let token = getToken();

    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const isExpired = payload.exp * 1000 < Date.now();
        if (isExpired) {
          token = await refreshAccessToken();
        }
      } catch {
        token = await refreshAccessToken();
      }
    }

    if (!token) {
      setIsConnecting(false);
      return;
    }

    const apiUrl = API_SOCKET_URL; // Đảm bảo URL không có /api ở cuối

    const client = new Client({
      webSocketFactory: () => new SockJS(`${apiUrl}/ws`),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      onConnect: () => {
        setIsConnected(true);
        setIsConnecting(false);
        console.log("[WS] Connected");
        client.subscribe(
          `/topic/conversation.${conversationId}`,
          (message: Message) => {
            try {
              const response: ChatMessageResponse = JSON.parse(message.body);
              onMessageReceived(response);
            } catch (e) {
              console.error("[WS] Lỗi parse message:", e);
            }
          },
        );
        client.subscribe(
          `/topic/conversation.${conversationId}.typing`,
          (message: Message) => {
            try {
              const event: TypingEvent = JSON.parse(message.body);
              onTypingReceived(event);
            } catch (e) {
              console.error("[WS] Lỗi parse typing event:", e);
            }
          },
        );
        client.subscribe(
          `/topic/conversation.${conversationId}.read`,
          (message: Message) => {
            try {
              const event: ReadReceiptEvent = JSON.parse(message.body);
              onReadReceiptReceived(event);
            } catch (e) {
              console.error("[WS] Lỗi parse read receipt:", e);
            }
          },
        );
      },

      onDisconnect: () => {
        setIsConnected(false);
        setIsConnecting(false);
        console.log("[WS] Disconnected");
      },

      onStompError: async (frame) => {
        console.error("[WS] STOMP error:", frame.body);
        setIsConnecting(false);

        if (isAuthError(frame.body)) {
          const newToken = await refreshAccessToken();
          if (newToken) {
            disconnect();
            await connect();
          }
          return;
        }

        toast.error("Lỗi kết nối chat. Đang thử lại...");
      },

      onWebSocketError: async (event) => {
        console.error("[WS] WebSocket error:", event);
        setIsConnecting(false);
      },
    });

    client.activate();
    clientRef.current = client;
  }, [
    conversationId,
    getToken,
    refreshAccessToken,
    disconnect,
    isAuthError,
    onMessageReceived,
    onTypingReceived,
    onReadReceiptReceived,
  ]);

  const sendMessage = useCallback((request: ChatMessageRequest) => {
    if (!clientRef.current?.connected) {
      toast.error("Chưa kết nối. Vui lòng thử lại.");
      return;
    }

    clientRef.current.publish({
      destination: `/app/chat.send/${request.conversationId}`,
      body: JSON.stringify({
        conversationId: request.conversationId,
        messageType: request.messageType,
        content: request.content ?? null,
        attachments: request.attachments ?? [],
      }),
    });
  }, []);

  // Gửi typing notification
  const sendTyping = useCallback(
    (isTyping: boolean) => {
      if (!clientRef.current?.connected || !conversationId) return;

      clientRef.current.publish({
        destination: `/app/chat.typing/${conversationId}`,
        body: JSON.stringify({ isTyping }),
      });
    },
    [conversationId],
  );

  // Gửi read receipt
  const sendReadReceipt = useCallback(() => {
    if (!clientRef.current?.connected || !conversationId) return;

    clientRef.current.publish({
      destination: `/app/chat.read/${conversationId}`,
      body: "",
    });
  }, [conversationId]);

  useEffect(() => {
    if (conversationId) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [conversationId]);

  return {
    isConnected,
    isConnecting,
    sendMessage,
    sendTyping,
    sendReadReceipt,
    connect,
    disconnect,
  };
}
