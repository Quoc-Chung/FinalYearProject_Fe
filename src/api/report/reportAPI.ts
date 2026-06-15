import axiosInstance from "@/api/axiosInstance";
import type { ApiResponse } from "@/types/auth";

export type ReportReason =
  | "SPAM"
  | "FAKE"
  | "INAPPROPRIATE"
  | "PROHIBITED"
  | "OTHER";

export type ReportStatus = "PENDING" | "APPROVED" | "REJECTED";

export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: "SPAM", label: "Spam hoặc quảng cáo" },
  { value: "FAKE", label: "Hàng giả hoặc lừa đảo" },
  { value: "INAPPROPRIATE", label: "Nội dung không phù hợp" },
  { value: "PROHIBITED", label: "Hàng cấm hoặc bị hạn chế" },
  { value: "OTHER", label: "Khác" },
];

export interface ReportItem {
  reportId: number;
  postId: number;
  postTitle: string;
  reason: string;
  description: string | null;
  status: ReportStatus;
  createdAt: string;
  reporter: {
    userId: number;
    fullName: string;
    avatarUrl: string | null;
  };
}

export interface UserReportStats {
  userId: number;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  totalPosts: number;
  approvedPosts: number;
  rejectedPosts: number;
  pendingPosts: number;
  followerCount: number;
  followingCount: number;
}

export interface UserPostDetail {
  postId: number;
  title: string;
  description: string | null;
  price: number | null;
  status: string;
  categoryName: string | null;
  brandName: string | null;
  conditionGrade: string | null;
  thumbnailUrl: string | null;
  createdAt: string;
  viewCount: number;
  reactionCount: number;
  commentCount: number;
}

export interface FullReport {
  postStatusSummary: Record<string, number>;
  userStatusSummary: Record<string, number>;
  totalUsers: number;
  totalPosts: number;
  totalComments: number;
  totalReactions: number;
  totalFollowers: number;
}

export interface CategoryStats {
  categoryId: number;
  categoryName: string;
  postCount: number;
  approvedCount: number;
  soldCount: number;
  pendingCount: number;
  percentage: number;
}

export interface PageInfo {
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  current_page: number;
  total_elements: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: PageInfo | null;
}

export const getUserReportStats = async (
  searchText?: string,
  page: number = 1,
  size: number = 10
): Promise<PaginatedResponse<UserReportStats>> => {
  const params = new URLSearchParams();
  if (searchText) params.append("searchText", searchText);
  params.append("page", String(page));
  params.append("size", String(size));
  const response = await axiosInstance.get<ApiResponse<UserReportStats[]>>(
    `/reports/users?${params.toString()}`
  );
  return {
    data: response.data.data as unknown as UserReportStats[],
    page: response.data.page as PageInfo | null,
  };
};

export const getAdminReports = async (
  status?: ReportStatus,
  page: number = 1,
  size: number = 10
): Promise<PaginatedResponse<ReportItem>> => {
  const params = new URLSearchParams();
  if (status) params.append("status", status);
  params.append("page", String(page));
  params.append("size", String(size));

  const response = await axiosInstance.get<ApiResponse<ReportItem[]>>(
    `/reports/admin?${params.toString()}`
  );

  return {
    data: (response.data.data ?? []) as unknown as ReportItem[],
    page: response.data.page as PageInfo | null,
  };
};

export const resolvePostReports = async (postId: number, isViolation: boolean) => {
  const response = await axiosInstance.put<ApiResponse<null>>(
    `/reports/posts/${postId}/resolve`,
    null,
    {
      params: { isViolation },
    }
  );
  return response.data;
};

export const getFullReport = async (): Promise<ApiResponse<FullReport>> => {
  const response = await axiosInstance.get<ApiResponse<FullReport>>("/reports/full");
  return response.data;
};

export const getCategoryStats = async (): Promise<ApiResponse<CategoryStats[]>> => {
  const response = await axiosInstance.get<ApiResponse<CategoryStats[]>>("/reports/categories");
  return response.data;
};

export const getUserPosts = async (
  userId: number
): Promise<ApiResponse<UserPostDetail[]>> => {
  const response = await axiosInstance.get<ApiResponse<UserPostDetail[]>>(
    `/reports/users/${userId}/posts`
  );
  return response.data;
};

export const getUserStats = async (
  userId: number
): Promise<ApiResponse<UserReportStats>> => {
  const response = await axiosInstance.get<ApiResponse<UserReportStats>>(
    `/reports/users/${userId}`
  );
  return response.data;
};

export const getPostDetail = async (postId: number) => {
  const response = await axiosInstance.get(`/post/${postId}`);
  return response.data;
};

export const createReport = async (
  postId: number,
  reason: ReportReason,
  description?: string
) => {
  const response = await axiosInstance.post(`/reports/post/${postId}`, {
    reason,
    description,
  });
  return response.data;
};

export const checkUserReported = async (postId: number): Promise<boolean> => {
  const response = await axiosInstance.get<ApiResponse<boolean>>(
    `/reports/post/${postId}/check`
  );
  const data = response.data.data;
  // Backend returns APIResponse<Boolean>, data is List<Boolean> -> [true] or [false]
  if (Array.isArray(data)) {
    return Boolean(data[0]);
  }
  return Boolean(data);
};

export interface PostViolationReport {
  reportId: number;
  reason: ReportReason;
  description: string | null;
  status: ReportStatus;
  createdAt: string;
  reporter: {
    userId: number;
    fullName: string;
    avatarUrl: string | null;
  };
}

export const getPostViolationReports = async (
  postId: number
): Promise<ApiResponse<PostViolationReport[]>> => {
  const response = await axiosInstance.get<ApiResponse<PostViolationReport[]>>(
    `/reports/post/${postId}`
  );
  return response.data;
};
