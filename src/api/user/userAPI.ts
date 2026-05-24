import axiosInstance from "@/api/axiosInstance";
import type { ApiResponse, User } from "@/types/auth";

export interface PageInfo {
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  current_page: number;
  total_elements: number;
}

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

// Types for Seller Info API
export interface SellerListing {
  postId: number;
  title: string;
  price: number;
  formattedPrice: string;
  postedAt: string;
  image: string;
}

export interface SellerStats {
  exchanges: number;
  posts: number;
  responseRate: string;
  responseTime: string;
}

export interface SellerMeetLocation {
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
  meetLocation: SellerMeetLocation;
  sharedImages: string[];
  notes: string[];
}

export interface TrustScore {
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
  responseRate?: string;
  responseTime?: string;
}

export interface TrustScoreResponse extends ApiResponse<TrustScore[]> {}

/**
 * Lấy thông tin seller profile của một user.
 * GET /api/user/seller/{userId}
 * @param userId - ID của người dùng cần lấy thông tin
 */
export const getSellerInfo = async (
  userId: number
): Promise<ApiResponse<SellerInfo[]>> => {
  const response = await axiosInstance.get<ApiResponse<SellerInfo[]>>(
    `/user/seller/${userId}`
  );
  return response.data;
};

/**
 * Lấy điểm trust score của một user.
 * GET /api/user/trust-score/{userId}
 * @param userId - ID của người dùng cần lấy trust score
 */
export const getTrustScore = async (
  userId: number
): Promise<TrustScoreResponse> => {
  const response = await axiosInstance.get<TrustScoreResponse>(
    `/user/trust-score/${userId}`
  );
  return response.data;
};
