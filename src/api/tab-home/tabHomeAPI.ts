import axiosInstance from "../axiosInstance";
import type { AxiosRequestConfig } from "axios";

// ─── Types ───────────────────────────────────────────────────────────────────

export type MediaType = "IMAGE" | "VIDEO";

export interface PostMediaItem {
  imageId: number;
  mediaType: MediaType;
  publicUrl: string;
  thumbnailUrl: string | null;
  sortOrder: number;
  width: number;
  height: number;
  duration: number | null;
}

export interface FollowingPost {
  postId: number;
  userId: number;
  fullName: string;
  avatarUrl: string;
  address: string;
  title: string;
  countReaction: number;
  countComment: number;
  price: number;
  images: PostMediaItem[];
}

export interface PopularSearch {
  keyword: string;
  resultCount: number;
}

export interface SuggestedSeller {
  userId: number;
  fullName: string;
  countPost: string;
  countFlow: string;
  avatarUrl: string;
  isFollowing: boolean;
}

export interface TodayActivity {
  countPort: number;
  newUser: number;
  countReaction: number;
  numberOfVisits: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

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
 * Lấy bài đăng từ những người đang theo dõi
 * GET /api/tabhome/posts-following
 */
export async function getPostsFollowing(
  config?: AxiosRequestConfig
): Promise<ApiResponse<FollowingPost[]>> {
  const response = await axiosInstance.get<
    BackendApiResponse<FollowingPost[]>
  >("/tabhome/posts-following", config);
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: raw.data,
  };
}

/**
 * Lấy danh sách từ khóa tìm kiếm phổ biến
 * GET /api/tabhome/popular-searches
 */
export async function getPopularSearches(
  config?: AxiosRequestConfig
): Promise<ApiResponse<PopularSearch[]>> {
  const response = await axiosInstance.get<
    BackendApiResponse<PopularSearch[]>
  >("/tabhome/popular-searches", config);
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: raw.data,
  };
}

/**
 * Lấy danh sách người bán được đề xuất
 * GET /api/tabhome/suggested-sellers
 */
export async function getSuggestedSellers(
  config?: AxiosRequestConfig
): Promise<ApiResponse<SuggestedSeller[]>> {
  const response = await axiosInstance.get<
    BackendApiResponse<SuggestedSeller[]>
  >("/tabhome/suggested-sellers", config);
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: raw.data,
  };
}

/**
 * Lấy thống kê hoạt động hôm nay
 * GET /api/tabhome/today-activity
 */
export async function getTodayActivity(
  config?: AxiosRequestConfig
): Promise<ApiResponse<TodayActivity>> {
  const response = await axiosInstance.get<
    BackendApiResponse<TodayActivity[]>
  >("/tabhome/today-activity", config);
  const raw = response.data;
  const data = Array.isArray(raw.data) ? raw.data[0] : raw.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: data as TodayActivity,
  };
}