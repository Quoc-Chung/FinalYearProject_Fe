import axiosInstance from "@/api/axiosInstance";
import type { ApiResponse } from "@/types/auth";

// ── Dashboard Stats ─────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalPosts: number;
  newPostsToday: number;
  totalUsers: number;
  newUsersToday: number;
  totalViews: number;
  viewsToday: number;
  pendingPosts: number;
  approvedPosts: number;
  soldPosts: number;
  rejectedPosts: number;
  violatedPosts: number;
  totalReports: number;
  pendingReports: number;
  postsGrowth: number;
  usersGrowth: number;
  viewsGrowth: number;
}

// ── Daily Stats ────────────────────────────────────────────────────────────────

export interface DailyStats {
  dayName: string;      // "T2", "T3", "T4", "T5", "T6", "T7", "CN"
  date: string;          // "2026-05-20"
  posts: number;         // Số bài viết mới trong ngày
  newUsers: number;      // Số người dùng mới trong ngày
  views: number;         // Số lượt xem trong ngày
  approvedPosts: number; // Số bài được duyệt trong ngày
  soldPosts: number;    // Số bài bán được trong ngày
}

// ── Category Stats ─────────────────────────────────────────────────────────────

export interface CategoryStats {
  categoryId: number;
  categoryName: string;
  postCount: number;
  approvedCount: number;
  soldCount: number;
  pendingCount: number;
  percentage: number;
}

// ── Recent Post ────────────────────────────────────────────────────────────────

export interface RecentPost {
  postId: number;
  title: string;
  authorName: string;
  authorAvatar: string | null;
  categoryName: string;
  price: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SOLD" | "HIDDEN" | "VIOLATION";
  createdAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
}

// ── Recent User ────────────────────────────────────────────────────────────────

export interface RecentUser {
  userId: number;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  status: "INACTIVE" | "ACTIVE" | "BANNED" | "DELETED";
  createdAt: string;
  postCount: number;
  trustScore: number;
}

// ── Full Dashboard Response ────────────────────────────────────────────────────

export interface DashboardData {
  stats: DashboardStats;
  weeklyStats: DailyStats[];
  categoryStats: CategoryStats[];
  recentPosts: RecentPost[];
  recentUsers: RecentUser[];
}

// ── API Endpoints ─────────────────────────────────────────────────────────────

/**
 * Lấy toàn bộ dashboard
 * GET /api/dashboard
 */
export const getFullDashboard = async (): Promise<ApiResponse<DashboardData>> => {
  const response = await axiosInstance.get<ApiResponse<DashboardData>>("/dashboard");
  return response.data;
};

/**
 * Lấy các số liệu thống kê tổng quan
 * GET /api/dashboard/stats
 * Backend trả về: { status, data: [DashboardStats], page, extraData }
 */
export const getDashboardStats = async (): Promise<ApiResponse<DashboardStats>> => {
  const response = await axiosInstance.get<ApiResponse<DashboardStats>>("/dashboard/stats");
  return response.data;
};

/**
 * Lấy số liệu theo ngày trong 7 ngày gần nhất
 * GET /api/dashboard/weekly
 * Backend trả về: { status, data: [DailyStats], page, extraData }
 */
export const getWeeklyStats = async (): Promise<ApiResponse<DailyStats[]>> => {
  const response = await axiosInstance.get<ApiResponse<DailyStats[]>>("/dashboard/weekly");
  return response.data;
};

/**
 * Lấy số liệu bài viết theo danh mục
 * GET /api/dashboard/categories
 * Backend trả về: { status, data: [CategoryStats], page, extraData }
 */
export const getCategoryStats = async (): Promise<ApiResponse<CategoryStats[]>> => {
  const response = await axiosInstance.get<ApiResponse<CategoryStats[]>>("/dashboard/categories");
  return response.data;
};

/**
 * Lấy danh sách bài viết gần đây
 * GET /api/dashboard/posts?limit=5
 * Backend trả về: { status, data: [RecentPost], page, extraData }
 */
export const getRecentPosts = async (limit: number = 5): Promise<ApiResponse<RecentPost[]>> => {
  const response = await axiosInstance.get<ApiResponse<RecentPost[]>>(
    `/dashboard/posts?limit=${limit}`
  );
  return response.data;
};

/**
 * Lấy danh sách người dùng mới gần đây
 * GET /api/dashboard/users?limit=5
 * Backend trả về: { status, data: [RecentUser], page, extraData }
 */
export const getRecentUsers = async (limit: number = 5): Promise<ApiResponse<RecentUser[]>> => {
  const response = await axiosInstance.get<ApiResponse<RecentUser[]>>(
    `/dashboard/users?limit=${limit}`
  );
  return response.data;
};
