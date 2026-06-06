import axiosInstance from "../axiosInstance";
import type { AxiosRequestConfig } from "axios";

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
  countApproved: number;
  countRejected: number;
}

export interface NewestPostSidebar {
  postId: number;
  title: string;
  price: number;
  formattedPrice: string;
  thumbnailUrl: string | null;
  mediaType: string | null;
  userId: number;
  userFullName: string;
  userAvatarUrl: string | null;
  countReaction: number;
  countComment: number;
  createdAt: string;
  relativeTime: string;
}

interface BackendStatus {
  code: string;
  message: string;
  label: string;
}

interface BackendApiResponse<T> {
  status: BackendStatus;
  data: T;
  page: unknown | null;
  extraData: Record<string, unknown>;
}

interface TabApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * Lấy bài đăng từ những người đang theo dõi
 * GET /api/tabhome/posts-following
 */
export async function getPostsFollowing(
  config?: AxiosRequestConfig
): Promise<TabApiResponse<FollowingPost[]>> {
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
): Promise<TabApiResponse<PopularSearch[]>> {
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
): Promise<TabApiResponse<SuggestedSeller[]>> {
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
): Promise<TabApiResponse<TodayActivity>> {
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

/**
 * Lấy bài đăng mới nhất trong ngày cho sidebar
 * GET /api/tabhome/newest-posts?limit=5
 */
export async function getNewestPostsSidebar(
  limit = 5,
  config?: AxiosRequestConfig
): Promise<{ data: NewestPostSidebar[] }> {
  const response = await axiosInstance.get<
    BackendApiResponse<NewestPostSidebar[]>
  >(`/tabhome/newest-posts?limit=${limit}`, config);
  return { data: response.data.data };
}
