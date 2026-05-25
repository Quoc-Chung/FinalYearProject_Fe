import axiosInstance from "../axiosInstance";

export interface ReporterInfo {
  userId: number;
  fullName: string;
  avatarUrl: string;
}

export interface ReportResponse {
  reportId: number;
  postId: number;
  postTitle: string;
  reporter: ReporterInfo;
  reason: string;
  description: string;
  status: string;
  createdAt: string;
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

function unwrap<T>(raw: BackendApiResponse<T[]>): T | null {
  const item = Array.isArray(raw.data) ? raw.data[0] : raw.data;
  return (item as T) ?? null;
}

/**
 * Báo cáo một bài viết.
 * POST /api/reports/post/{postId}
 */
export const createReport = async (
  postId: number,
  reason: string,
  description?: string
): Promise<ReportResponse> => {
  const response = await axiosInstance.post<BackendApiResponse<ReportResponse[]>>(
    `/reports/post/${postId}`,
    { reason, description }
  );
  const result = unwrap<ReportResponse>(response.data);
  if (!result) throw new Error("Không nhận được phản hồi từ máy chủ");
  return result;
};

/**
 * Lấy danh sách báo cáo của một bài viết (admin).
 * GET /api/reports/post/{postId}
 */
export const getReportsByPost = async (
  postId: number,
  page = 1,
  size = 10
): Promise<{ data: ReportResponse[]; total: number }> => {
  const response = await axiosInstance.get<BackendApiResponse<ReportResponse[]>>(
    `/reports/post/${postId}`,
    { params: { page, size } }
  );
  const raw = response.data;
  return {
    data: Array.isArray(raw.data) ? raw.data : [],
    total: (raw.page as { total_elements?: number })?.total_elements ?? 0,
  };
};

/**
 * Lấy danh sách báo cáo của tôi.
 * GET /api/reports/my-reports
 */
export const getMyReports = async (
  page = 1,
  size = 10
): Promise<{ data: ReportResponse[]; total: number }> => {
  const response = await axiosInstance.get<BackendApiResponse<ReportResponse[]>>(
    `/reports/my-reports`,
    { params: { page, size } }
  );
  const raw = response.data;
  return {
    data: Array.isArray(raw.data) ? raw.data : [],
    total: (raw.page as { total_elements?: number })?.total_elements ?? 0,
  };
};

// ── Report reasons ────────────────────────────────────────────────────────────

export const REPORT_REASONS = [
  { value: "SPAM", label: "Spam / Quảng cáo" },
  { value: "FRAUD", label: "Lừa đảo" },
  { value: "COUNTERFEIT", label: "Hàng giả / Hàng nhái" },
  { value: "INAPPROPRIATE", label: "Nội dung không phù hợp" },
  { value: "PRICE_MISMATCH", label: "Giá không đúng" },
  { value: "WRONG_INFO", label: "Thông tin sai lệch" },
  { value: "SELLER_RUDE", label: "Người bán thái độ không tốt" },
  { value: "OTHER", label: "Khác" },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["value"];
