import axiosInstance from "@/api/axiosInstance";
import type { AxiosRequestConfig } from "axios";

export interface PostReviewRequest {
  rating: number;
  comment?: string;
}

export interface PostReviewUserSummary {
  userId: number;
  fullName: string;
  avatarUrl: string | null;
}

export interface PostReviewResponse {
  reviewId: number;
  postId: number;
  postTitle?: string;
  user: PostReviewUserSummary;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PostReviewStats {
  postId: number;
  postTitle?: string;
  averageRating: number;
  totalReviews: number;
}

interface BackendApiResponse<T> {
  status: {
    code: string;
    message: string;
    label: string;
  };
  data: T;
  page: {
    totalPages?: number;
    has_next?: boolean;
    has_previous?: boolean;
    current_page?: number;
    totalElements?: number;
  } | null;
  extraData: Record<string, unknown>;
}

function unwrapSingle<T>(raw: BackendApiResponse<T[]>): T | null {
  if (!Array.isArray(raw.data)) return null;
  const first = raw.data[0];
  if (Array.isArray(first)) return (first as T[]) ?? null;
  return first as T;
}

function unwrapList<T>(raw: BackendApiResponse<T[][] | T[]>): T[] {
  if (!Array.isArray(raw.data)) return [];
  const first = raw.data[0];
  if (Array.isArray(first)) return first as T[];
  return raw.data as T[];
}

export interface PaginatedPostReviews {
  data: PostReviewResponse[];
  page: {
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
    currentPage: number;
    totalElements: number;
  };
}

/**
 * Tạo đánh giá cho bài viết
 * POST /api/post-reviews/post/{postId}
 */
export async function createPostReview(
  postId: number,
  request: PostReviewRequest,
  config?: AxiosRequestConfig,
): Promise<PostReviewResponse> {
  const response = await axiosInstance.post<BackendApiResponse<PostReviewResponse[]>>(
    `/post-reviews/post/${postId}`,
    request,
    config,
  );
  const raw = response.data;
  const item = unwrapSingle<PostReviewResponse>(raw);
  if (!item) throw new Error("Tạo đánh giá thất bại");
  return item;
}

/**
 * Lấy danh sách đánh giá theo postId (phân trang)
 * GET /api/post-reviews/post/{postId}
 */
export async function getPostReviews(
  postId: number,
  page: number = 1,
  size: number = 10,
  config?: AxiosRequestConfig,
): Promise<PaginatedPostReviews> {
  const response = await axiosInstance.get<BackendApiResponse<PostReviewResponse[]>>(
    `/post-reviews/post/${postId}`,
    { ...config, params: { page, size } },
  );
  const raw = response.data;
  const pageInfo = raw.page ?? {};
  return {
    data: unwrapList(raw),
    page: {
      totalPages: pageInfo.totalPages ?? 1,
      hasNext: pageInfo.has_next ?? false,
      hasPrevious: pageInfo.has_previous ?? false,
      currentPage: pageInfo.current_page ?? page,
      totalElements: pageInfo.totalElements ?? 0,
    },
  };
}

/**
 * Lấy thống kê đánh giá của bài viết
 * GET /api/post-reviews/post/{postId}/stats
 */
export async function getPostReviewStats(
  postId: number,
  config?: AxiosRequestConfig,
): Promise<PostReviewStats> {
  const response = await axiosInstance.get<BackendApiResponse<PostReviewStats[]>>(
    `/post-reviews/post/${postId}/stats`,
    config,
  );
  const raw = response.data;
  const item = unwrapSingle<PostReviewStats>(raw);
  if (!item) throw new Error("Lấy thống kê đánh giá thất bại");
  return item;
}
