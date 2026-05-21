import axiosInstance from "../axiosInstance";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface PostCollectionRequest {
  name: string;
  isDefault?: boolean;
}

export interface PostCollectionResponse {
  collectionId: number;
  name: string;
  isDefault: boolean;
  createdAt: string;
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
 * Thêm collection mới
 * POST /api/post-collection/add
 * Response: data: [ { collectionId, name, isDefault, createdAt } ]
 */
export async function addPostCollection(
  request: PostCollectionRequest
): Promise<ApiResponse<PostCollectionResponse>> {
  const response = await axiosInstance.post<
    BackendApiResponse<PostCollectionResponse[]>
  >("/post-collection/add", request);
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: unwrapSingle(raw),
  };
}

/**
 * Cập nhật collection
 * PUT /api/post-collection/update/{id}
 * Response: data: [ { collectionId, name, isDefault, createdAt } ]
 */
export async function updatePostCollection(
  id: number,
  request: PostCollectionRequest
): Promise<ApiResponse<PostCollectionResponse>> {
  const response = await axiosInstance.put<
    BackendApiResponse<PostCollectionResponse[]>
  >(`/post-collection/update/${id}`, request);
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: unwrapSingle(raw),
  };
}

/**
 * Xóa collection (xóa luôn các bài đã lưu trong đó)
 * DELETE /api/post-collection/delete/{id}
 * Response: data: [ null ]
 */
export async function deletePostCollection(
  id: number
): Promise<ApiResponse<null>> {
  const response = await axiosInstance.delete<BackendApiResponse<null[]>>(
    `/post-collection/delete/${id}`
  );
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: null,
  };
}

/**
 * Lấy danh sách collection của user hiện tại
 * GET /api/post-collection/list
 * Response: data: [ [ { collectionId, name, isDefault, createdAt } ] ]  ← array lồng array
 */
export async function getMyCollections(): Promise<
  ApiResponse<PostCollectionResponse[]>
> {
  const response = await axiosInstance.get<
    BackendApiResponse<PostCollectionResponse[][] | PostCollectionResponse[]>
  >("/post-collection/list");
  const raw = response.data;
  return {
    success: raw.status.code === "200",
    message: raw.status.message,
    data: unwrapList(raw),
  };
}