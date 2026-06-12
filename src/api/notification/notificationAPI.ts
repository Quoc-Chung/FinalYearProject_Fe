import { axiosAuthInstance } from "@/api/axiosInstance";

export type NotificationType =
  | "POST_APPROVED"
  | "POST_REJECTED"
  | "POST_REACTED"
  | "POST_COMMENTED"
  | "COMMENT_REACTED"
  | "USER_FOLLOWED"
  | "CHAT_MESSAGE"
  | "POST_REVIEW"
  | "POST_REPORT"
  | "USER_REPORT"
  | "ABUSE_DETECTED"
  | "SYSTEM"
  | "TRANSACTION_COMPLETED"
  | "POST_PENDING"
  | "USER_REGISTER";

export interface NotificationActor {
  actorId: number;
  actorName: string;
  actorAvatar: string | null;
}

export interface Notification {
  notificationId: number;
  type: NotificationType;
  title: string;
  content: string | null;
  targetUrl: string;
  data: Record<string, unknown> | null;
  isRead: boolean;
  createdAt: string;
  actor: NotificationActor | null;
}

// Data payload cho TRANSACTION_COMPLETED notification
export interface TransactionNotificationData {
  transactionId: number;
  postId: number;
  postTitle: string;
  role: "BUYER" | "SELLER";
  canReview: boolean;
  buyerId?: number;
  buyerName?: string;
  buyerAvatarUrl?: string | null;
  sellerId?: number;
  sellerName?: string;
  sellerAvatarUrl?: string | null;
}

export interface NotificationPage {
  content: Notification[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface FetchNotificationsParams {
  page?: number;
  size?: number;
}

export async function fetchNotifications(
  params: FetchNotificationsParams = {},
): Promise<NotificationPage> {
  const { page = 0, size = 20 } = params;
  const response = await axiosAuthInstance.get("/notifications", {
    params: { page, size },
  });
  const data = response.data?.data;
  return {
    content: data ?? [],
    totalElements: response.data?.page?.totalElements ?? 0,
    totalPages: response.data?.page?.totalPages ?? 0,
    size: response.data?.page?.size ?? size,
    number: response.data?.page?.currentPage ?? page,
    first: response.data?.page?.currentPage === 0,
    last: !(response.data?.page?.hasNext ?? false),
    empty: (data ?? []).length === 0,
  };
}

export async function fetchUnreadCount(): Promise<number> {
  const response = await axiosAuthInstance.get("/notifications/unread-count");
  return response.data?.data?.[0] ?? 0;
}

export async function markNotificationAsRead(
  notificationId: number,
): Promise<Notification> {
  const response = await axiosAuthInstance.put(
    `/notifications/${notificationId}/read`,
  );
  return response.data?.data?.[0];
}

export async function markAllNotificationsAsRead(): Promise<number> {
  const response = await axiosAuthInstance.put("/notifications/read-all");
  return response.data?.data?.[0] ?? 0;
}

// ── Notification Settings ──────────────────────────────────────────────────────

export interface NotificationSettingsResponse {
  prefId?: number;
  type: string;
  enabled: boolean;
}

export interface UpdateNotificationSettingRequest {
  type: string;
  enabled: boolean;
}

export async function getNotificationSettings(): Promise<NotificationSettingsResponse[]> {
  const response = await axiosAuthInstance.get("/notifications/settings");
  const data = response.data?.data;
  return Array.isArray(data) ? data : [];
}

export async function updateNotificationSetting(
  payload: UpdateNotificationSettingRequest
): Promise<NotificationSettingsResponse | null> {
  const response = await axiosAuthInstance.put("/notifications/settings", payload);
  return response.data?.data?.[0] ?? null;
}

export async function updateMultipleNotificationSettings(
  settings: UpdateNotificationSettingRequest[]
): Promise<NotificationSettingsResponse[]> {
  const response = await axiosAuthInstance.put("/notifications/settings/batch", settings);
  return response.data?.data ?? [];
}
