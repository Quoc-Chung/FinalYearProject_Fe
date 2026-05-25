import axiosInstance from "../axiosInstance";
import type { AxiosRequestConfig } from "axios";

// ─── Types ───────────────────────────────────────────────────────────────────

export type ReactionType = "LIKE" | "LOVE" | "HAHA" | "WOW" | "SAD" | "ANGRY";

export interface ReactionCounts {
  LIKE: number;
  LOVE: number;
  HAHA: number;
  WOW: number;
  SAD: number;
  ANGRY: number;
}

export interface ReactionUserInfo {
  userId: number;
  fullName: string;
  ward: string | null;
  province: string | null;
  avatarUrl: string | null;
  trustScore: number;
}

export interface ReactionResponse {
  reactionId: number;
  postId: number;
  userId: number;
  reactionType: ReactionType;
  createdAt: string;
  reactionCounts: ReactionCounts;
  totalReactions: number;
  userReactionType: ReactionType | null;
}

export interface PostReactionReportResponse {
  postId: number;
  totalReactions: number;
  reactionCounts: ReactionCounts;
  topReaction: ReactionType | null;
  likeCount: number;
  loveCount: number;
  hahaCount: number;
  wowCount: number;
  sadCount: number;
  angryCount: number;
  likeUsers: ReactionUserInfo[];
  loveUsers: ReactionUserInfo[];
  hahaUsers: ReactionUserInfo[];
  wowUsers: ReactionUserInfo[];
  sadUsers: ReactionUserInfo[];
  angryUsers: ReactionUserInfo[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Backend API response format (status.code instead of success)
interface BackendApiResponse<T> {
  status: {
    code: string;
    message: string;
    label: string;
  };
  data: T;
  page: null | unknown;
  extraData: Record<string, unknown>;
}

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * Thêm reaction cho bài viết
 * POST /api/reactions/post/{postId}
 */
export async function addReaction(
  postId: number,
  reactionType: ReactionType,
): Promise<ApiResponse<ReactionResponse>> {
  const response = await axiosInstance.post<
    BackendApiResponse<ReactionResponse[]>
  >(`/reactions/post/${postId}`, { reactionType });
  const raw = response.data;
  const reactionData = Array.isArray(raw.data)
    ? raw.data[0] ?? raw.data
    : raw.data ?? {};
  const data: ReactionResponse = {
    reactionId: reactionData?.reactionId ?? 0,
    postId: reactionData?.postId ?? postId,
    userId: reactionData?.userId ?? 0,
    reactionType: reactionData?.reactionType ?? reactionType,
    createdAt: reactionData?.createdAt ?? new Date().toISOString(),
    reactionCounts: reactionData?.reactionCounts ?? {
      LIKE: 0, LOVE: 0, HAHA: 0, WOW: 0, SAD: 0, ANGRY: 0,
    },
    totalReactions: reactionData?.totalReactions ?? 0,
    userReactionType: reactionData?.userReactionType ?? reactionType,
  };
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data,
  };
}

/**
 * Cập nhật reaction cho bài viết
 * PUT /api/reactions/post/{postId}
 */
export async function updateReaction(
  postId: number,
  reactionType: ReactionType,
): Promise<ApiResponse<ReactionResponse>> {
  const response = await axiosInstance.put<
    BackendApiResponse<ReactionResponse[]>
  >(`/reactions/post/${postId}`, { reactionType });
  const raw = response.data;
  const reactionData = Array.isArray(raw.data)
    ? raw.data[0] ?? raw.data
    : raw.data ?? {};
  const data: ReactionResponse = {
    reactionId: reactionData?.reactionId ?? 0,
    postId: reactionData?.postId ?? postId,
    userId: reactionData?.userId ?? 0,
    reactionType: reactionData?.reactionType ?? reactionType,
    createdAt: reactionData?.createdAt ?? new Date().toISOString(),
    reactionCounts: reactionData?.reactionCounts ?? {
      LIKE: 0, LOVE: 0, HAHA: 0, WOW: 0, SAD: 0, ANGRY: 0,
    },
    totalReactions: reactionData?.totalReactions ?? 0,
    userReactionType: reactionData?.userReactionType ?? reactionType,
  };
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data,
  };
}

/**
 * Xóa reaction khỏi bài viết
 * DELETE /api/reactions/post/{postId}
 */
export async function deleteReaction(
  postId: number,
): Promise<ApiResponse<null>> {
  const response = await axiosInstance.delete<BackendApiResponse<null>>(
    `/reactions/post/${postId}`,
  );
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: null,
  };
}

/**
 * Lấy reaction của bài viết (có thể không cần auth)
 * GET /api/reactions/post/{postId}
 */
export async function getPostReaction(
  postId: number,
  config?: AxiosRequestConfig,
): Promise<
  ApiResponse<
    Omit<
      ReactionResponse,
      "reactionId" | "userId" | "reactionType" | "createdAt"
    >
  >
> {
  const response = await axiosInstance.get<
    BackendApiResponse<
      Omit<
        ReactionResponse,
        "reactionId" | "userId" | "reactionType" | "createdAt"
      >[]
    >
  >(`/reactions/post/${postId}`, config);
  const raw = response.data;
  const reactionData = Array.isArray(raw.data) ? raw.data[0] : raw.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: reactionData as Omit<
      ReactionResponse,
      "reactionId" | "userId" | "reactionType" | "createdAt"
    >,
  };
}

/**
 * Lấy reactions của user hiện tại
 * GET /api/reactions/user/me
 */
export async function getMyReactions(): Promise<
  ApiResponse<ReactionResponse[]>
> {
  const response =
    await axiosInstance.get<BackendApiResponse<ReactionResponse[]>>(
      "/reactions/user/me",
    );
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: raw.data,
  };
}

/**
 * Lấy báo cáo chi tiết reaction của bài viết
 * GET /api/reactions/post/{postId}/report
 */
export async function getReactionReport(
  postId: number,
  config?: AxiosRequestConfig,
): Promise<ApiResponse<PostReactionReportResponse>> {
  const response = await axiosInstance.get<
    BackendApiResponse<PostReactionReportResponse>
  >(`/reactions/post/${postId}/report`, config);
  const raw = response.data;
  console.log("[getReactionReport] Raw response:", raw);

  // Handle array response
  let data: PostReactionReportResponse;
  if (Array.isArray(raw.data)) {
    data = raw.data[0];
  } else {
    data = raw.data;
  }

  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data,
  };
}

export async function getReactionsForPosts(
  postIds: number[],
): Promise<ApiResponse<Record<number, { totalReactions: number; topReaction: ReactionType | null }>>> {
  if (postIds.length === 0) {
    return { success: true, message: "No posts", data: {} };
  }
  const response = await axiosInstance.get<
    BackendApiResponse<ReactionCountItem[]>
  >(`/reactions/posts/counts`, {
    params: { postIds: postIds.join(",") },
  });
  const raw = response.data;
  // Backend returns List<ReactionCountItem> — convert to Record<postId, count>
  const data: Record<number, { totalReactions: number; topReaction: ReactionType | null }> = {};
  if (Array.isArray(raw.data)) {
    for (const item of raw.data) {
      data[item.postId] = {
        totalReactions: item.totalReactions,
        topReaction: item.topReaction as ReactionType | null,
      };
    }
  }
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data,
  };
}

interface ReactionCountItem {
  postId: number;
  totalReactions: number;
  topReaction: string | null;
}

// ─── Reaction Labels ──────────────────────────────────────────────────────────

export const REACTION_LABELS: Record<ReactionType, string> = {
  LIKE: "Thích",
  LOVE: "Yêu thích",
  HAHA: "Haha",
  WOW: "Wow",
  SAD: "Buồn",
  ANGRY: "Giận",
};

export const REACTION_EMOJIS: Record<ReactionType, string> = {
  LIKE: "👍",
  LOVE: "❤️",
  HAHA: "😂",
  WOW: "😮",
  SAD: "😢",
  ANGRY: "😡",
};
