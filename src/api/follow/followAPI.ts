import axiosInstance from "@/api/axiosInstance";
import type { AxiosRequestConfig } from "axios";

export interface FollowUserInfo {
  userId: number;
  fullName: string;
  avatarUrl: string | null;
  trustScore: number;
  postCount: number;
  followerCount: number;
  followingCount: number;
}

export interface FollowResponse {
  followId: number;
  user: {
    userId: number;
    fullName: string;
    avatarUrl: string | null;
    trustScore: number;
    postCount: number;
    followerCount: number;
    followingCount: number;
  };
  createdAt: string;
}

export interface FollowCountResponse {
  userId: number;
  followerCount: number;
  followingCount: number;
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

function unwrapList<T>(raw: BackendApiResponse<T[][] | T[]>): T[] {
  if (!Array.isArray(raw.data)) return [];
  const first = raw.data[0];
  if (Array.isArray(first)) return first as T[];
  return raw.data as T[];
}

function unwrapSingle<T>(raw: BackendApiResponse<T[]>): T | null {
  if (!Array.isArray(raw.data)) return null;
  const first = raw.data[0];
  if (Array.isArray(first)) return (first as T[]) ?? null;
  return first as T;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: {
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
    currentPage: number;
    totalElements: number;
  };
}

/**
 * Follow một người dùng
 * POST /api/user-follow/{targetUserId}
 */
export async function followUser(
  targetUserId: number,
  config?: AxiosRequestConfig,
): Promise<void> {
  await axiosInstance.post(
    `/user-follow/${targetUserId}`,
    {},
    config,
  );
}

/**
 * Unfollow một người dùng
 * DELETE /api/user-follow/{targetUserId}
 */
export async function unfollowUser(
  targetUserId: number,
  config?: AxiosRequestConfig,
): Promise<void> {
  await axiosInstance.delete(
    `/user-follow/${targetUserId}`,
    config,
  );
}

/**
 * Lấy danh sách người mà mình đang follow
 * GET /api/user-follow/following
 */
export async function getFollowing(
  page: number = 1,
  size: number = 20,
  config?: AxiosRequestConfig,
): Promise<PaginatedResponse<FollowResponse>> {
  const response = await axiosInstance.get<BackendApiResponse<FollowResponse[]>>(
    "/user-follow/following",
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
 * Lấy danh sách người đang follow mình
 * GET /api/user-follow/followers
 */
export async function getFollowers(
  page: number = 1,
  size: number = 20,
  config?: AxiosRequestConfig,
): Promise<PaginatedResponse<FollowResponse>> {
  const response = await axiosInstance.get<BackendApiResponse<FollowResponse[]>>(
    "/user-follow/followers",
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
 * Lấy số lượng follow/follower của user hiện tại
 * GET /api/user-follow/follow-count
 */
export async function getFollowCount(
  config?: AxiosRequestConfig,
): Promise<FollowCountResponse> {
  const response = await axiosInstance.get<BackendApiResponse<FollowCountResponse[]>>(
    "/user-follow/follow-count",
    config,
  );
  const raw = response.data;
  const item = unwrapSingle<FollowCountResponse>(raw);
  return item ?? { userId: 0, followerCount: 0, followingCount: 0 };
}

/**
 * Kiểm tra currentUser có đang follow targetUser không
 * GET /api/user-follow/is-following/{targetUserId}
 */
export async function checkIsFollowing(
  targetUserId: number,
  config?: AxiosRequestConfig,
): Promise<boolean> {
  const response = await axiosInstance.get<BackendApiResponse<boolean[]>>(
    `/user-follow/is-following/${targetUserId}`,
    config,
  );
  const raw = response.data;
  if (raw.status.code === "200" && raw.data !== undefined) {
    // Backend trả về [boolean] nên lấy phần tử đầu
    if (Array.isArray(raw.data)) {
      return raw.data[0] ?? false;
    }
    return Boolean(raw.data);
  }
  return false;
}
