import { useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Bell, Check } from "lucide-react";
import {
  loadNotifications,
  loadUnreadCount,
  markAsRead,
  markAllAsRead,
} from "@/store/slices/notificationSlice";
import type { AppDispatch, RootState } from "@/store/store";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import type { Notification, TransactionNotificationData } from "@/api/notification/notificationAPI";
import { useAppSelector } from "@/store/index";
import { triggerReviewDialogFromNotification } from "@/contexts/NotificationContext";

function getNotificationIcon(type: Notification["type"]) {
  switch (type) {
    case "CHAT_MESSAGE":
      return "💬";
    case "POST_REACTED":
      return "❤️";
    case "POST_COMMENTED":
      return "💬";
    case "COMMENT_REACTED":
      return "😂";
    case "USER_FOLLOWED":
      return "👤";
    case "POST_APPROVED":
      return "✅";
    case "POST_REJECTED":
      return "❌";
    case "TRANSACTION_COMPLETED":
      return "🏆";
    default:
      return "🔔";
  }
}

function getIconColor(type: Notification["type"]): string {
  switch (type) {
    case "CHAT_MESSAGE":
      return "text-sky-400";
    case "POST_REACTED":
      return "text-rose-400";
    case "POST_COMMENTED":
      return "text-emerald-400";
    case "COMMENT_REACTED":
      return "text-amber-400";
    case "USER_FOLLOWED":
      return "text-violet-400";
    case "POST_APPROVED":
      return "text-emerald-400";
    case "POST_REJECTED":
      return "text-red-400";
    case "TRANSACTION_COMPLETED":
      return "text-amber-400";
    default:
      return "text-zinc-400";
  }
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Vừa xong";
  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHours < 24) return `${diffHours} giờ trước`;
  if (diffDays === 1) return "Hôm qua";
  if (diffDays < 7) return `${diffDays} ngày trước`;
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function NotificationsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { notifications, unreadCount, isLoading, hasMore, currentPage } =
    useAppSelector((state: RootState) => state.notification);

  useEffect(() => {
    dispatch(loadUnreadCount());
    dispatch(loadNotifications({ page: 0, size: 20 }));
  }, [dispatch]);

  const handleMarkAllAsRead = useCallback(() => {
    dispatch(markAllAsRead());
  }, [dispatch]);

  const handleNotificationClick = useCallback(
    (notification: Notification) => {
      if (!notification.isRead) {
        dispatch(markAsRead(notification.notificationId));
      }
      if (notification.type === "TRANSACTION_COMPLETED" && notification.data) {
        const txData = notification.data as unknown as TransactionNotificationData;
        if (txData?.canReview && txData?.role === "BUYER") {
          triggerReviewDialogFromNotification(txData);
          if (notification.targetUrl) {
            navigate(notification.targetUrl);
          }
          return;
        }
      }      
      if (notification.targetUrl) {
        navigate(notification.targetUrl);
      }
    },
    [dispatch, navigate],
  );
  const handleLoadMore = useCallback(() => {
    dispatch(loadNotifications({ page: currentPage, size: 20 }));
  }, [dispatch, currentPage]);

  return (
    <div className="min-h-screen bg-white dark:bg-[#09090b]">
      <div className="mx-auto max-w-2xl px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="size-6 text-cyan-500 dark:text-cyan-400" />
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Thông báo</h1>
            {unreadCount > 0 && (
              <span className="rounded-full bg-blue-500 px-2.5 py-0.5 text-xs font-semibold text-white dark:bg-blue-600">
                {unreadCount} chưa đọc
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              className="text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              <Check className="mr-1.5 size-4" />
              Đánh dấu tất cả đã đọc
            </Button>
          )}
        </div>

        {isLoading && notifications.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="size-8 animate-spin rounded-full border-2 border-zinc-300 border-t-cyan-500 dark:border-zinc-600 dark:border-t-cyan-500" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500 dark:text-zinc-400">
            <Bell className="mb-4 size-16 opacity-20" />
            <p className="text-lg font-medium">Chưa có thông báo nào</p>
            <p className="mt-1 text-sm">Thông báo sẽ xuất hiện ở đây</p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              {notifications.map((notification) => (
                <button
                  key={notification.notificationId}
                  type="button"
                  onClick={() => handleNotificationClick(notification)}
                  className={[
                    "flex w-full gap-4 rounded-xl border p-4 text-left transition",
                    notification.isRead
                      ? "border-zinc-200 bg-zinc-50 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:bg-zinc-800/50"
                      : "border-zinc-300 bg-white hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/30 dark:hover:bg-zinc-800/60",
                  ].join(" ")}
                >
                  <div
                    className={[
                      "grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-100 text-base dark:bg-zinc-800",
                      getIconColor(notification.type),
                    ].join(" ")}
                  >
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug text-zinc-900 dark:text-zinc-100">
                      {notification.title}
                    </p>
                    {notification.content && (
                      <p className="mt-1 text-sm text-zinc-600 line-clamp-2 dark:text-zinc-400">
                        {notification.content}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-500">
                      {formatTimeAgo(notification.createdAt)}
                    </p>
                  </div>
                  {!notification.isRead && (
                    <span
                      className="mt-1 size-2 shrink-0 rounded-full bg-blue-500"
                      aria-hidden
                    />
                  )}
                </button>
              ))}
            </div>

            {hasMore && (
              <div className="mt-6 flex justify-center">
                <Button
                  variant="outline"
                  onClick={handleLoadMore}
                  disabled={isLoading}
                  className="border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                >
                  {isLoading ? "Đang tải..." : "Tải thêm"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
