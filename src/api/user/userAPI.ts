import axiosInstance from "@/api/axiosInstance";
import type { ApiResponse, User } from "@/types/auth";

export interface PageInfo {
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  current_page: number;
  total_elements: number;
}

// ── UserMetadata ─────────────────────────────────────────────────────────────
export interface UserMetadataResponse {
  trustScore: number;
  countPost: number;
  countUserFollow: number;
  ratingScore: number;
  reviewCount: number;
}

/**
 * Lấy metadata của user hiện tại (trust score, số bài viết, số người theo dõi, rating).
 * GET /api/user/metadata
 */
export const getUserMetadata = async (): Promise<ApiResponse<UserMetadataResponse>> => {
  const response = await axiosInstance.get<ApiResponse<UserMetadataResponse>>("/user/metadata");
  return response.data;
};

/**
 * Lấy metadata của một user cụ thể (trust score, số bài viết, số người theo dõi, rating).
 * GET /api/user/metadata/{userId}
 */
export const getUserMetadataById = async (userId: number): Promise<ApiResponse<UserMetadataResponse>> => {
  const response = await axiosInstance.get<ApiResponse<UserMetadataResponse>>(`/user/metadata/${userId}`);
  return response.data;
};

// ── TrustScore ────────────────────────────────────────────────────────────────
export interface TrustScoreResponse {
  userId: number;
  trustScore: number;
  avgRating: number;
  reviewCount: number;
  followerCount: number;
  violationCount: number;
  ratingBonus: number;
  tenureBonus: number;
  violationPenalty: number;
  scoreBreakdown: string;
}

/**
 * Lấy điểm trust score của một user.
 * GET /api/user/trust-score/{userId}
 */
export const getTrustScore = async (userId: number): Promise<ApiResponse<TrustScoreResponse>> => {
  const response = await axiosInstance.get<ApiResponse<TrustScoreResponse>>(
    `/user/trust-score/${userId}`
  );
  return response.data;
};

export interface UpdateUserRequest {
  fullName?: string;
  phone?: string;
  bio?: string;
  addressId?: number;
  avatar?: File;
}

export interface SearchUserRequest {
  searchText?: string;
  status?: "ACTIVE" | "INACTIVE" | "BANNED";
  page?: number;
  size?: number;
}

export interface UpdateUserStatusRequest {
  status: "ACTIVE" | "INACTIVE" | "BANNED";
  reason?: string;
}

export interface UserApiResponse extends ApiResponse<User[]> {
  page: PageInfo | null;
}

export const updateUserApi = async (
  payload: UpdateUserRequest
): Promise<ApiResponse<User>> => {
  const formData = new FormData();

  if (payload.fullName !== undefined) {
    formData.append("fullName", payload.fullName);
  }
  if (payload.phone !== undefined) {
    formData.append("phone", payload.phone);
  }
  if (payload.bio !== undefined) {
    formData.append("bio", payload.bio);
  }
  if (payload.addressId !== undefined) {
    formData.append("addressId", String(payload.addressId));
  }
  if (payload.avatar) {
    formData.append("avatar", payload.avatar);
  }

  const response = await axiosInstance.put<ApiResponse<User>>(
    "/user/me",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export const searchUsers = async (
  params: SearchUserRequest
): Promise<UserApiResponse> => {
  const queryParams = new URLSearchParams();

  if (params.searchText) {
    queryParams.append("searchText", params.searchText);
  }
  if (params.status) {
    queryParams.append("status", params.status);
  }
  if (params.page !== undefined) {
    queryParams.append("page", String(params.page));
  }
  if (params.size !== undefined) {
    queryParams.append("size", String(params.size));
  }

  const response = await axiosInstance.get<UserApiResponse>(
    `/user/search?${queryParams.toString()}`
  );

  return response.data;
};

export const updateUserStatus = async (
  userId: number,
  payload: UpdateUserStatusRequest
): Promise<ApiResponse<null>> => {
  const response = await axiosInstance.put<ApiResponse<null>>(
    `/user/update-status/${userId}`,
    payload
  );

  return response.data;
};

/**
 * Follow một người dùng.
 * POST /api/user-follow/{userId}
 * @param userId - ID của người dùng cần follow
 */
export const followUser = async (
  userId: number
): Promise<ApiResponse<[null]>> => {
  const response = await axiosInstance.post<ApiResponse<[null]>>(
    `/user-follow/${userId}`
  );
  return response.data;
};

/**
 * Unfollow một người dùng.
 * DELETE /api/user-follow/{userId}
 * @param userId - ID của người dùng cần unfollow
 */
export const unfollowUser = async (
  userId: number
): Promise<ApiResponse<[null]>> => {
  const response = await axiosInstance.delete<ApiResponse<[null]>>(
    `/user-follow/${userId}`
  );
  return response.data;
};

// ── SellerInfo ─────────────────────────────────────────────────────────────────
export interface SellerListing {
  postId: number;
  title: string;
  price: number;
  formattedPrice: string;
  postedAt: string;
  thumbnailUrl: string | null;
}

export interface SellerStats {
  posts: number;
  followers: number;
  avgRating: string;
  reviewCount: number;
}

export interface MeetLocation {
  name: string;
  address: string;
}

export interface SellerInfo {
  userId: number;
  username: string;
  joinDate: string;
  trustScore: string;
  stats: SellerStats;
  listings: SellerListing[];
  meetLocation: MeetLocation;
  sharedImages: string[];
  notes: string[];
}

/**
 * Lấy thông tin seller profile của một user.
 * GET /api/user/seller/{userId}
 */
export const getSellerInfo = async (
  userId: number
): Promise<ApiResponse<SellerInfo>> => {
  const response = await axiosInstance.get<ApiResponse<SellerInfo>>(
    `/user/seller/${userId}`
  );
  return response.data;
};

// ── Top Sellers ─────────────────────────────────────────────────────────────────
export interface TopSeller {
  userId: number;
  fullName: string;
  countPost: number;
  countFollower: number;
  avatarUrl: string | null;
}

export interface TopSellerApiResponse {
  status: {
    code: string;
    message: string;
    label: string;
  };
  data: TopSeller[];
  page: unknown | null;
  extraData: Record<string, unknown>;
}

/**
 * Lấy top người bán theo số lượng bài đăng.
 * GET /api/user/top-sellers?limit=5
 */
export const getTopSellers = async (limit = 5): Promise<TopSellerApiResponse> => {
  const response = await axiosInstance.get<TopSellerApiResponse>(
    `/user/top-sellers?limit=${limit}`
  );
  return response.data;
};
