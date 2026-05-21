import axiosInstance from "../axiosInstance";
import type { AxiosRequestConfig } from "axios";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface SavePostResponse {
  savedId: number;
  postId: number;
  collectionId: number;
  notifyOnUpdate: boolean;
  savedAt: string;
}

export interface PostMediaInfo {
  imageId: number;
  mediaType: "IMAGE" | "VIDEO";
  publicUrl: string;
  thumbnailUrl: string | null;
  sortOrder: number;
  width: number;
  height: number;
  duration: number | null;
}

export interface PostCategoryInfo {
  categoryId: number;
  name: string;
  iconUrl: string;
}

export interface PostBrandInfo {
  brandId: number;
  name: string;
  logoUrl: string;
}

export interface PostAuthorInfo {
  userId: number;
  fullName: string;
  avatarUrl: string;
  phone: string;
}

export interface PostAddressInfo {
  addressId: number;
  fullAddress: string;
  district: string;
  city: string;
}

export interface PostAttributeInfo {
  attributeKey: string;
  attributeValue: string;
  sortOrder: number;
}

export interface SavedPostDetail {
  postId: number;
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  conditionGrade: string;
  status: string;
  createdAt: string | null;
  updatedAt: string | null;
  approvedBy: number | null;
  approvedAt: string | null;
  rejectedReason: string | null;
  currentUserReaction: string | null;
  category: PostCategoryInfo | null;
  brand: PostBrandInfo | null;
  author: PostAuthorInfo;
  address: PostAddressInfo | null;
  images: PostMediaInfo[];
  attributes: PostAttributeInfo[];
  tags: string[];
  commentCount: number | null;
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

// ─── Helpers ─────────────────────────────────────────────────────────────────

// Unwrap single item: data: [ {...} ] → {...}
function unwrapSingle<T>(raw: BackendApiResponse<T[]>): T {
  const item = Array.isArray(raw.data) ? raw.data[0] : raw.data;
  return item as T;
}

// Unwrap list: data: [ [{...}, {...}] ] → [{...}, {...}]
function unwrapList<T>(raw: BackendApiResponse<T[][] | T[]>): T[] {
  if (!Array.isArray(raw.data)) return [];
  const first = raw.data[0];
  // data: [ [ {...} ] ] — array lồng array
  if (Array.isArray(first)) return first as T[];
  // data: [ {...} ] — array thường
  return raw.data as T[];
}

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * Lưu bài đăng vào collection
 * POST /api/save-post/save?postId=&collectionId=
 * Response: data: [ { savedId, postId, collectionId, notifyOnUpdate, savedAt } ]
 */
export async function savePost(
  postId: number,
  collectionId: number
): Promise<ApiResponse<SavePostResponse>> {
  const response = await axiosInstance.post<
    BackendApiResponse<SavePostResponse[]>
  >("/save-post/save", null, {
    params: { postId, collectionId },
  });
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: unwrapSingle(raw),
  };
}

/**
 * Bỏ lưu bài đăng khỏi collection
 * POST /api/save-post/un-save?postId=&collectionId=
 * Response: data: [ null ]
 */
export async function unSavePost(
  postId: number,
  collectionId: number
): Promise<ApiResponse<null>> {
  const response = await axiosInstance.post<BackendApiResponse<null[]>>(
    "/save-post/un-save",
    null,
    {
      params: { postId, collectionId },
    }
  );
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: null,
  };
}

/**
 * Lấy danh sách bài đăng đã lưu trong một collection
 * GET /api/save-post/get-all-by-save=post?collectionId=
 * Response: data: [ [ { postId, title, ... } ] ]  ← array lồng array
 */
export async function getSavedPostsByCollection(
  collectionId: number,
  config?: AxiosRequestConfig
): Promise<ApiResponse<SavedPostDetail[]>> {
  const response = await axiosInstance.get<
    BackendApiResponse<SavedPostDetail[][] | SavedPostDetail[]>
  >("/save-post/get-all-by-save=post", {
    ...config,
    params: { collectionId },
  });
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: unwrapList(raw),
  };
}