import axiosInstance from "@/api/axiosInstance";
import type { AxiosRequestConfig } from "axios";

export interface ReviewRequest {
  rating: number;
  comment: string;
  tags?: string[];
  transactionId?: number;
}

export interface UserSummary {
  userId: number;
  fullName: string;
  avatarUrl: string | null;
}

export interface ReviewResponse {
  reviewId: number;
  fromUser: UserSummary;
  rating: number;
  comment: string;
  tags: string;
  transactionId?: number;
  createdAt: string;
  updatedAt: string;
}

interface BackendApiResponse<T> {
  status: {
    code: string;
    message: string;
    label: string;
  };
  data: T;
  page: unknown | null;
  extraData: Record<string, unknown>;
}
function unwrapSingle<T>(raw: BackendApiResponse<T[]>): T | null {
  if (!raw?.data || !Array.isArray(raw.data)) return null;
  return raw.data.length > 0 ? raw.data[0] : null;
}
function unwrapList<T>(raw: BackendApiResponse<T[][] | T[]>): T[] {
  if (!Array.isArray(raw.data)) return [];
  const first = raw.data[0];
  if (Array.isArray(first)) return first as T[];
  return raw.data as T[];
}

export interface PaginatedReviews {
  data: ReviewResponse[];
  page: {
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
    currentPage: number;
    totalElements: number;
  };
}

/**
 * Đánh giá một người dùng
 * POST /api/user-reviews/review/{toUserId}
 */
export async function reviewUser(
  toUserId: number,
  request: ReviewRequest,
  config?: AxiosRequestConfig,
): Promise<ReviewResponse> {
  const response = await axiosInstance.post<BackendApiResponse<ReviewResponse[]>>(
    `/user-reviews/review/${toUserId}`,
    request,
    config,
  );
  const raw = response.data;
  const item = unwrapSingle<ReviewResponse>(raw);
  if (!item) throw new Error("Review failed");
  return item;
}

/**
 * Lấy danh sách đánh giá của mình
 * GET /api/user-reviews/me
 */
export async function getMyReviews(
  page: number = 1,
  size: number = 10,
  config?: AxiosRequestConfig,
): Promise<PaginatedReviews> {
  const response = await axiosInstance.get<BackendApiResponse<ReviewResponse[]>>(
    "/user-reviews/me",
    { ...config, params: { page, size } },
  );
  const raw = response.data;
  const pageInfo = raw.page as {
    totalPages?: number;
    has_next?: boolean;
    has_previous?: boolean;
    current_page?: number;
    totalElements?: number;
  } | null;
  return {
    data: unwrapList(raw),
    page: {
      totalPages: pageInfo?.totalPages ?? 1,
      hasNext: pageInfo?.has_next ?? false,
      hasPrevious: pageInfo?.has_previous ?? false,
      currentPage: pageInfo?.current_page ?? page,
      totalElements: pageInfo?.totalElements ?? 0,
    },
  };
}

/**
 * Lấy danh sách đánh giá của một user
 * GET /api/user-reviews/user/{userId}
 */
export async function getUserReviews(
  userId: number,
  page: number = 1,
  size: number = 10,
  config?: AxiosRequestConfig,
): Promise<PaginatedReviews> {
  const response = await axiosInstance.get<BackendApiResponse<ReviewResponse[]>>(
    `/user-reviews/user/${userId}`,
    { ...config, params: { page, size } },
  );
  const raw = response.data;
  const pageInfo = raw.page as {
    totalPages?: number;
    has_next?: boolean;
    has_previous?: boolean;
    current_page?: number;
    totalElements?: number;
  } | null;
  return {
    data: unwrapList(raw),
    page: {
      totalPages: pageInfo?.totalPages ?? 1,
      hasNext: pageInfo?.has_next ?? false,
      hasPrevious: pageInfo?.has_previous ?? false,
      currentPage: pageInfo?.current_page ?? page,
      totalElements: pageInfo?.totalElements ?? 0,
    },
  };
}

/**
 * Kiểm tra xem user hiện tại có transaction với user khác không
 * GET /api/user-reviews/has-transaction/{userId}
 */
export async function hasTransactionWithUser(
  userId: number,
  config?: AxiosRequestConfig,
): Promise<boolean> {
  const response = await axiosInstance.get<BackendApiResponse<boolean[]>>(
    `/user-reviews/has-transaction/${userId}`,
    config,
  );
  const raw = response.data;
  const first = raw.data[0];
  if (Array.isArray(first)) return (first as boolean[])[0] ?? false;
  return (first as boolean) ?? false;
}
