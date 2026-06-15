import axiosInstance from "@/api/axiosInstance";
import type { ApiResponse } from "@/types/auth";

export type AppealStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface AppealUser {
  userId: number;
  fullName: string;
  avatarUrl: string | null;
}

export interface AppealAdmin {
  userId: number;
  fullName: string;
}

export interface AppealResponse {
  appealId: number;
  postId: number;
  postTitle: string;
  postThumbnail: string | null;
  user: AppealUser;
  reason: string;
  adminNote: string | null;
  status: AppealStatus;
  processedBy: AppealAdmin | null;
  processedAt: string | null;
  createdAt: string;
}

export interface CreateAppealRequest {
  postId: number;
  reason: string;
}

export interface PageInfo {
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  current_page: number;
  total_elements: number;
}

export interface PaginatedAppealsResponse {
  data: AppealResponse[];
  page: PageInfo | null;
}

export const createAppeal = async (
  postId: number,
  reason: string
): Promise<ApiResponse<AppealResponse>> => {
  const response = await axiosInstance.post<ApiResponse<AppealResponse>>(`/appeals`, {
    postId,
    reason,
  });
  return response.data;
};

export const getAppeals = async (
  status?: AppealStatus,
  page: number = 1,
  size: number = 10
): Promise<PaginatedAppealsResponse> => {
  const params = new URLSearchParams();
  if (status) params.append("status", status);
  params.append("page", String(page));
  params.append("size", String(size));

  const response = await axiosInstance.get<ApiResponse<AppealResponse[]>>(
    `/appeals?${params.toString()}`
  );
  return {
    data: (response.data.data ?? []) as unknown as AppealResponse[],
    page: response.data.page as PageInfo | null,
  };
};

export const getMyAppeals = async (
  page: number = 1,
  size: number = 10
): Promise<PaginatedAppealsResponse> => {
  const params = new URLSearchParams();
  params.append("page", String(page));
  params.append("size", String(size));

  const response = await axiosInstance.get<ApiResponse<AppealResponse[]>>(
    `/appeals/my-appeals?${params.toString()}`
  );
  return {
    data: (response.data.data ?? []) as unknown as AppealResponse[],
    page: response.data.page as PageInfo | null,
  };
};

export const getAppealById = async (
  appealId: number
): Promise<ApiResponse<AppealResponse>> => {
  const response = await axiosInstance.get<ApiResponse<AppealResponse>>(
    `/appeals/${appealId}`
  );
  return response.data;
};

export const checkUserAppealed = async (postId: number): Promise<boolean> => {
  const response = await axiosInstance.get<ApiResponse<boolean>>(
    `/appeals/check/${postId}`
  );
  const data = response.data.data;
  if (Array.isArray(data)) {
    return (data[0] as unknown as boolean) ?? false;
  }
  return (data as unknown as boolean) ?? false;
};

export const processAppeal = async (
  appealId: number,
  decision: AppealStatus,
  adminNote?: string
): Promise<ApiResponse<AppealResponse>> => {
  const params = new URLSearchParams();
  params.append("decision", decision);
  if (adminNote) params.append("adminNote", adminNote);

  const response = await axiosInstance.put<ApiResponse<AppealResponse>>(
    `/appeals/${appealId}/process?${params.toString()}`
  );
  return response.data;
};

export const countPendingAppeals = async (): Promise<number> => {
  const response = await axiosInstance.get<ApiResponse<number>>(`/appeals/count/pending`);
  return (response.data.data as unknown as number) ?? 0;
};
