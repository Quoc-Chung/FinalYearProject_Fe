import { useEffect, useRef, useCallback, useState } from "react";
import { Client, type Message } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { toast } from "sonner";
import { store } from "@/store/store";
import { clearAuth, setTokens } from "@/store/slices/authSlice";
import { addNotification, addAdminNotification } from "@/store/slices/notificationSlice";
import axios from "axios";
import type { Notification } from "@/api/notification/notificationAPI";
import { isAdminUser } from "@/utils/auth/auth";

export function useNotificationWebSocket() {
  const clientRef = useRef<Client | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const userIdRef = useRef<number | null>(null);
  const processedNotificationIds = useRef<Set<number>>(new Set()); // Prevent duplicate toasts
  const subscriptionRef = useRef<{ user?: { unsubscribe: () => void }; admin?: { unsubscribe: () => void } }>({});

  const getToken = useCallback(() => {
    const state = store.getState();
    if (state.auth.accessToken) {
      return state.auth.accessToken;
    }
    return localStorage.getItem("accessToken");
  }, []);

  const disconnect = useCallback(() => {
    if (clientRef.current) {
      // Unsubscribe from all subscriptions first
      subscriptionRef.current.user?.unsubscribe();
      subscriptionRef.current.admin?.unsubscribe();
      subscriptionRef.current = {};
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
        `${import.meta.env.VITE_API_URL || "http://localhost:8000"}/auth/refresh-token`,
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
    } catch {
      store.dispatch(clearAuth());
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

  // Auto-connect when authenticated, disconnect when logout
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    const userId = store.getState().auth.user?.userId;

    if (!userId) {
      return;
    }

    userIdRef.current = userId;
    const connectWebSocketRef = {
      current: async () => {
        if (clientRef.current?.connected) return;
        if (!store.getState().auth.isAuthenticated) return;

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

        const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";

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
            console.log("[WS-NOTI] Connected");

            const currentUserId = userIdRef.current;
            if (!currentUserId) return;

            // Unsubscribe from existing subscriptions before creating new ones
            subscriptionRef.current.user?.unsubscribe();
            subscriptionRef.current.admin?.unsubscribe();

            const userSubscription = client.subscribe(
              `/topic/user.${currentUserId}.notifications`,
              (message: Message) => {
                try {
                  const notification: Notification = JSON.parse(message.body);
                  // Skip if already processed (prevent duplicate toasts)
                  if (processedNotificationIds.current.has(notification.notificationId)) {
                    console.log("[WS-NOTI] Skipping duplicate notification:", notification.notificationId);
                    return;
                  }
                  processedNotificationIds.current.add(notification.notificationId);
                  // Keep only last 100 IDs to prevent memory leak
                  const firstKey = processedNotificationIds.current.values().next().value;
                  if (firstKey !== undefined) {
                    processedNotificationIds.current.delete(firstKey);
                  }

                  store.dispatch(addNotification(notification));
                  // Don't show toast for chat messages - they're handled by the chat UI
                  if (notification.type !== "CHAT_MESSAGE") {
                    toast(notification.title, {
                      description: notification.content,
                    });
                  }
                } catch (e) {
                  console.error("[WS-NOTI] Parse error:", e);
                }
              },
            );
            subscriptionRef.current.user = userSubscription;

            // Subscribe to admin notifications topic if user is admin
            const currentUser = store.getState().auth.user;
            if (isAdminUser(currentUser)) {
              const adminSubscription = client.subscribe(
                "/topic/admin/notifications",
                (message: Message) => {
                  try {
                    const notification: Notification = JSON.parse(message.body);
                    // Skip if already processed
                    if (processedNotificationIds.current.has(notification.notificationId)) {
                      console.log("[WS-NOTI] Skipping duplicate admin notification:", notification.notificationId);
                      return;
                    }
                    processedNotificationIds.current.add(notification.notificationId);
                    store.dispatch(addAdminNotification(notification));
                    // Don't show toast for chat messages - they're handled by the chat UI
                    if (notification.type !== "CHAT_MESSAGE") {
                      toast(notification.title, {
                        description: notification.content,
                        duration: 5000,
                      });
                    }
                    console.log("[WS-NOTI] Admin notification received:", notification);
                  } catch (e) {
                    console.error("[WS-NOTI] Admin parse error:", e);
                  }
                },
              );
              subscriptionRef.current.admin = adminSubscription;
              console.log("[WS-NOTI] Subscribed to /topic/admin/notifications");
            }
          },

          onDisconnect: () => {
            setIsConnected(false);
            setIsConnecting(false);
            console.log("[WS-NOTI] Disconnected");
          },

          onStompError: async (frame) => {
            console.error("[WS-NOTI] STOMP error:", frame.headers, frame.body);
            setIsConnecting(false);

            if (isAuthError(frame.body)) {
              const newToken = await refreshAccessToken();
              if (newToken) {
                disconnect();
                connectWebSocketRef.current?.();
              }
              return;
            }
          },

          onWebSocketError: (event) => {
            console.error("[WS-NOTI] WebSocket error:", event);
            setIsConnecting(false);
          },
        });

        client.activate();
        clientRef.current = client;
      },
    };

    const state = store.getState();
    if (state.auth.isAuthenticated && userId) {
      connectWebSocketRef.current();
    }

    unsubscribe = store.subscribe(() => {
      const currentState = store.getState();
      const currentUserId = currentState.auth.user?.userId;

      if (currentState.auth.isAuthenticated && currentUserId && !clientRef.current?.connected) {
        userIdRef.current = currentUserId;
        connectWebSocketRef.current();
      } else if (!currentState.auth.isAuthenticated && clientRef.current) {
        disconnect();
      }
    });

    return () => {
      unsubscribe?.();
      disconnect();
    };
  }, [getToken, refreshAccessToken, disconnect, isAuthError]);

  return {
    isConnected,
    isConnecting,
    connect: () => {
      const userId = store.getState().auth.user?.userId;
      if (userId) {
        userIdRef.current = userId;
      }
    },
    disconnect,
  };
}
