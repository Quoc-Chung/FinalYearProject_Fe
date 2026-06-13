import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Bell,
  Search,
  LogOut,
  MessageCircle,
  Tag,
  ShieldAlert,
  FileText,
  AlertCircle,
  UserPlus,
  CheckCircle,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/useLogout";
import { useState, useEffect, useCallback, useRef } from "react";
import {
  fetchNotifications as fetchNotificationsAPI,
  fetchUnreadCount as fetchUnreadCountAPI,
  markNotificationAsRead as markAsReadAPI,
  markAllNotificationsAsRead as markAllAsReadAPI,
  type Notification,
} from "@/api/notification/notificationAPI";
import { useAppSelector } from "@/store/index";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { API_SOCKET_URL } from "../../../constants";

// Map notification type sang icon
const getNotificationIcon = (type: string) => {
  switch (type) {
    case "POST_REPORT":
    case "POST_PENDING":
      return FileText;
    case "USER_REPORT":
    case "ABUSE_DETECTED":
      return ShieldAlert;
    case "AI_DETECTION":
      return Tag;
    case "USER_REGISTER":
      return UserPlus;
    case "CHAT_MESSAGE":
      return MessageCircle;
    case "SYSTEM":
      return AlertCircle;
    default:
      return Bell;
  }
};

// Map notification type sang màu icon
const getNotificationColor = (type: string) => {
  switch (type) {
    case "POST_REPORT":
    case "USER_REPORT":
      return "text-red-400";
    case "POST_PENDING":
      return "text-black dark:text-white";
    case "ABUSE_DETECTED":
    case "AI_DETECTION":
      return "text-amber-400";
    case "USER_REGISTER":
      return "text-violet-400";
    case "CHAT_MESSAGE":
      return "text-sky-400";
    case "SYSTEM":
      return "text-blue-400";
    default:
      return "text-zinc-400";
  }
};

// Format thời gian tương đối
const formatTimeAgo = (dateStr: string): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diff < 60) return `${diff} giây trước`;
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} ngày trước`;
  return date.toLocaleDateString("vi-VN");
};

export function AdminHeader() {
  const logoutHandler = useLogout("/sign-in");
  const currentUser = useAppSelector((state) => state.auth.user);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const wsClientRef = useRef<Client | null>(null);
  const currentUserRef = useRef(currentUser);

  // Update ref khi currentUser thay đổi
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  // Lấy số thông báo chưa đọc
  const loadUnreadCount = useCallback(async () => {
    try {
      const count = await fetchUnreadCountAPI();
      setUnreadCount(count);
    } catch (error) {
      console.error("Lỗi khi lấy số thông báo chưa đọc:", error);
    }
  }, []);

  // Lấy danh sách thông báo gần đây
  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchNotificationsAPI({ page: 0, size: 10 });
      setNotifications(result.content);
    } catch (error) {
      console.error("Lỗi khi lấy thông báo:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load dữ liệu ban đầu
  useEffect(() => {
    loadUnreadCount();
    loadNotifications();

    // Poll mỗi 30 giây để cập nhật số thông báo
    const interval = setInterval(loadUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [loadUnreadCount, loadNotifications]);

  // Kết nối WebSocket để nhận thông báo realtime
  useEffect(() => {
    if (!currentUser?.userId) return;

    const connectWebSocket = () => {
      const token = localStorage.getItem("accessToken");
      if (!token) return;

      const apiUrl = API_SOCKET_URL;
      const client = new Client({
        webSocketFactory: () => new SockJS(`${apiUrl}/ws`),
        connectHeaders: {
          Authorization: `Bearer ${token}`,
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 10000,
        heartbeatOutgoing: 10000,

        onConnect: () => {
          console.log("[Admin Noti WS] Connected");

          // Subscribe nhận thông báo realtime cho admin
          client.subscribe(
            `/topic/user.${currentUserRef.current?.userId}.notifications`,
            (message) => {
              try {
                const notification: Notification = JSON.parse(message.body);
                console.log("[Admin Noti WS] Received:", notification);

                // Thêm vào đầu danh sách
                setNotifications((prev) => [notification, ...prev].slice(0, 10));
                if (!notification.isRead) {
                  setUnreadCount((prev) => prev + 1);
                }
              } catch (e) {
                console.error("[Admin Noti WS] Parse error:", e);
              }
            }
          );
        },

        onDisconnect: () => {
          console.log("[Admin Noti WS] Disconnected");
        },

        onStompError: (frame) => {
          console.error("[Admin Noti WS] STOMP error:", frame.body);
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
  }, [currentUser?.userId]);

  // Đánh dấu tất cả đã đọc
  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsReadAPI();
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (error) {
      console.error("Lỗi khi đánh dấu đã đọc:", error);
    }
  };

  // Đánh dấu một thông báo đã đọc
  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await markAsReadAPI(notificationId);
      setUnreadCount((prev) => Math.max(0, prev - 1));
      setNotifications((prev) =>
        prev.map((n) => (n.notificationId === notificationId ? { ...n, isRead: true } : n))
      );
    } catch (error) {
      console.error("Lỗi khi đánh dấu đã đọc:", error);
    }
  };

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-6 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Bảng điều khiển</h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Tìm kiếm..."
            className="h-9 w-64 rounded-lg border border-zinc-200 bg-zinc-50 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:placeholder:text-zinc-500"
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="relative text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <Bell className="size-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={10}
            className="no-scrollbar w-[min(calc(100vw-2rem),380px)] max-w-[380px] rounded-xl border border-zinc-200 bg-white p-0 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Thông báo</p>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  className="flex items-center gap-1 text-xs font-medium text-black transition hover:text-zinc-700 dark:text-white dark:hover:text-zinc-200"
                >
                  <CheckCircle className="size-3" />
                  Đánh dấu đã đọc
                </button>
              )}
            </div>
            <div className="no-scrollbar max-h-[min(420px,calc(100vh-200px))] overflow-y-auto">
              {loading ? (
                // Skeleton loading
                [...Array(5)].map((_, i) => (
                  <div key={i} className="flex gap-3 border-b border-zinc-200 px-3 py-3 dark:border-zinc-800">
                    <div className="size-10 animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                      <div className="h-3 w-1/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    </div>
                  </div>
                ))
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-zinc-500">
                  <Bell className="mb-2 size-8 text-zinc-300 dark:text-zinc-600" />
                  <p className="text-sm">Chưa có thông báo nào</p>
                </div>
              ) : (
                notifications.map((item) => {
                  const Icon = getNotificationIcon(item.type);
                  const iconColor = getNotificationColor(item.type);
                  return (
                    <button
                      key={item.notificationId}
                      type="button"
                      onClick={() => !item.isRead && handleMarkAsRead(item.notificationId)}
                      className={[
                        "flex w-full gap-3 border-b border-zinc-200 px-3 py-3 text-left transition hover:bg-zinc-50 dark:border-zinc-800/80 dark:hover:bg-zinc-800/60",
                        !item.isRead ? "bg-blue-50 dark:bg-blue-500/10" : "",
                      ].join(" ")}
                    >
                      <div
                        className={[
                          "grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-100 dark:bg-zinc-800",
                          iconColor,
                        ].join(" ")}
                      >
                        <Icon className="size-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-snug text-zinc-900 dark:text-zinc-100">
                          {item.title}
                        </p>
                        {item.content && (
                          <p className="mt-0.5 text-xs text-zinc-500 line-clamp-1 dark:text-zinc-400">
                            {item.content}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                          {formatTimeAgo(item.createdAt)}
                        </p>
                      </div>
                      {!item.isRead && (
                        <span
                          className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-500"
                          aria-hidden
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>
            <DropdownMenuSeparator className="m-0 bg-zinc-200 dark:m-0 dark:bg-zinc-800" />
            <DropdownMenuItem className="cursor-pointer justify-center rounded-none py-3 text-sm text-zinc-700 focus:bg-zinc-100 focus:text-zinc-900 dark:text-zinc-300 dark:focus:bg-zinc-800 dark:focus:text-zinc-100">
              Xem tất cả thông báo
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Avatar className="size-9 border border-zinc-200 dark:border-zinc-700">
                <AvatarImage
                  src={currentUser?.avatarUrl || "https://i.pravatar.cc/80?img=33"}
                  alt={currentUser?.fullName || "Admin"}
                />
                <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black">
                  {currentUser?.fullName?.slice(0, 2).toUpperCase() || "AD"}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-64 rounded-xl border border-zinc-200 bg-white p-2 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <div className="mb-2 flex items-center gap-3 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
              <Avatar className="size-10 border border-zinc-200 dark:border-zinc-700">
                <AvatarImage
                  src={currentUser?.avatarUrl || "https://i.pravatar.cc/80?img=33"}
                  alt={currentUser?.fullName || "Admin"}
                />
                <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black">
                  {currentUser?.fullName?.slice(0, 2).toUpperCase() || "AD"}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {currentUser?.fullName || "Admin"}
                </p>
                <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">
                  {currentUser?.email || "admin@techsell.vn"}
                </p>
              </div>
            </div>
            <DropdownMenuItem
              onClick={logoutHandler}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-500/20 py-2.5 text-sm font-medium text-red-600 hover:bg-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:hover:bg-red-500/30"
            >
              <LogOut className="size-4" />
              Đăng xuất
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
