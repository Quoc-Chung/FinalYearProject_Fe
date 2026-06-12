import axiosInstance from "@/api/axiosInstance";

export interface PostAttribute {
  attributeKey: string;
  attributeValue: string;
  sortOrder: number;
}

export interface PostMedia {
  objectKey: string;
  thumbnailKey?: string | null;
  fileName: string;
  mimeType: string;
  fileSize: number;
  width?: number;
  height?: number;
  duration?: number;
  sortOrder: number;
}

export interface CreatePostRequest {
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  categoryId: number | null;
  brandId: number | null;
  conditionGrade: string;
  addressId: number;
  tagNames?: string[];
  attributes: PostAttribute[];
  mediaList: PostMedia[];
}

export interface CategoryInfo {
  categoryId: number;
  name: string;
  iconUrl?: string;
}

export interface BrandInfo {
  brandId: number;
  name: string;
  logoUrl?: string;
}

export interface AuthorInfo {
  userId: number;
  fullName: string;
  avatarUrl?: string | null;
  phone?: string | null;
}

export interface AddressInfo {
  addressId: number;
  fullAddress: string;
  district: string;
  city: string;
}

export interface PostImage {
  imageId: number;
  mediaType: string;
  publicUrl: string;
  thumbnailUrl?: string | null;
  sortOrder: number;
  width?: number;
  height?: number;
  duration?: number;
}

export interface Post {
  postId: number;
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  conditionGrade: string;
  status: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  approvedBy?: number | null;
  approvedAt?: string | null;
  rejectedReason?: string | null;
  currentUserReaction?: string | null;
  reactionCount?: number;
  topReaction?: string;
  category: CategoryInfo;
  brand: BrandInfo;
  author: AuthorInfo;
  address: AddressInfo;
  images: PostImage[];
  attributes: PostAttribute[];
  tags?: string[];
  commentCount: number;
}

export interface ApiResponse<T> {
  status: {
    code: string;
    message: string;
    label: string;
  };
  data: T;
  page: null;
  extraData: {};
}

export interface SearchPostParams {
  keyword?: string;
  province?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  size?: number;
}

export interface PageInfo {
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  current_page: number;
  total_elements: number;
}

export interface PaginatedApiResponse<T> {
  status: {
    code: string;
    message: string;
    label: string;
  };
  data: T;
  page: PageInfo;
  extraData: Record<string, unknown>;
}

export interface RejectPostRequest {
  reason: string;
}

export interface MyPostsParams {
  page?: number;
  size?: number;
}

export interface PostSellerInfo {
  userId: number;
  username: string;
  email: string;
  createDate: string;
  avatarUrl: string;
  addressLine: string;
  bio: string;
  rating: number;
  responseRate: number;
  trustScore: number;
  countFlow: number;
  postSellerList: Array<{
    postId: number;
    title: string;
    price: string;
    formattedPrice: string;
    thumbnailUrl: string | null;
    mediaType: string | null;
    countReaction: number;
    countComment: number;
    postedAt: string;
  }>;
}

const postAPI = {
  createPost: async (data: CreatePostRequest): Promise<ApiResponse<Post[]>> => {
    const response = await axiosInstance.post<ApiResponse<Post[]>>(
      "/post",
      data,
    );
    return response.data;
  },
  updatePost: async (
    postId: number,
    data: CreatePostRequest,
  ): Promise<ApiResponse<Post[]>> => {
    const response = await axiosInstance.put<ApiResponse<Post[]>>(
      `/post/${postId}`,
      data,
    );
    return response.data;
  },
  searchPosts: async (
    params: SearchPostParams,
  ): Promise<PaginatedApiResponse<Post[]>> => {
    const response = await axiosInstance.get<PaginatedApiResponse<Post[]>>(
      "/post/search",
      { params },
    );
    return response.data;
  },
  approvePost: async (postId: number): Promise<ApiResponse<Post[]>> => {
    const response = await axiosInstance.post<ApiResponse<Post[]>>(
      `/post/approve/${postId}`,
    );
    return response.data;
  },
  rejectPost: async (
    postId: number,
    reason: string,
  ): Promise<ApiResponse<Post[]>> => {
    const response = await axiosInstance.post<ApiResponse<Post[]>>(
      `/post/reject/${postId}`,
      null,
      { params: { reason } },
    );
    return response.data;
  },
  getAllApprovedPosts: async (params?: {
    keyword?: string;
    categoryId?: number;
    brandId?: number;
    ward?: string;
    province?: string;
  }): Promise<Post[]> => {
    const response = await axiosInstance.get<{
      status: { code: string; message: string; label: string };
      data: Post[];
      page: null;
      extraData: {};
    }>("/post/all-post-data", { params });
    const data = response.data.data;
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object" && "postId" in data)
      return [data as unknown as Post];
    return [];
  },

  getPostById: async (postId: number): Promise<ApiResponse<Post[]>> => {
    const response = await axiosInstance.get<ApiResponse<Post[]>>(
      `/post/${postId}`,
    );
    return response.data;
  },
  getMyPosts: async (
    params?: MyPostsParams,
  ): Promise<PaginatedApiResponse<Post[]>> => {
    const response = await axiosInstance.get<PaginatedApiResponse<Post[]>>(
      "/post/my-posts",
      { params },
    );
    return response.data;
  },
  getLatestPosts: async (keyword?: string): Promise<ApiResponse<Post[]>> => {
    const params = keyword ? { keyword } : {};
    const response = await axiosInstance.get<ApiResponse<Post[]>>(
      "/post/get-latest-posts",
      { params },
    );
    return response.data;
  },
  searchPostsByCategory: async (
    categoryId: number,
    keyword?: string,
  ): Promise<Post[]> => {
    const params: Record<string, number | string> = { categoryId };
    if (keyword) params.keyword = keyword;
    const response = await axiosInstance.get<{
      status: { code: string; message: string; label: string };
      data: Post[];
      page: null;
      extraData: {};
    }>("/post/search-category", { params });
    const data = response.data.data;
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object" && "postId" in data)
      return [data as unknown as Post];
    return [];
  },

  getPostDetailUser: async (
    postId: number,
  ): Promise<ApiResponse<PostSellerInfo[]>> => {
    const response = await axiosInstance.get<ApiResponse<PostSellerInfo[]>>(
      `/post/post-detail-user/${postId}`,
    );
    return response.data;
  },

  getHotPosts: async (keyword?: string): Promise<Post[]> => {
    const params = keyword ? { keyword } : {};
    const response = await axiosInstance.get<{
      status: { code: string; message: string; label: string };
      data: Post[];
      page: null;
      extraData: {};
    }>("/post/hot-post", { params });
    return response.data.data || [];
  },

  getPostsByUser: async (
    userId: number,
    params?: MyPostsParams,
  ): Promise<PaginatedApiResponse<Post[]>> => {
    const response = await axiosInstance.get<PaginatedApiResponse<Post[]>>(
      `/post/user/${userId}`,
      { params },
    );
    return response.data;
  },

  getMyPostsByStatus: async (
    status?: string,
    keyword?: string,
  ): Promise<ApiResponse<Post[]>> => {
    const params: Record<string, string> = {};
    if (status) params.status = status;
    if (keyword) params.keyword = keyword;
    const response = await axiosInstance.get<ApiResponse<Post[]>>(
      "/post/my-posts-by-status",
      { params },
    );
    return response.data;
  },

  hidePost: async (postId: number): Promise<ApiResponse<Post[]>> => {
    const response = await axiosInstance.put<ApiResponse<Post[]>>(
      `/post/hide/${postId}`,
    );
    return response.data;
  },

  markAsSold: async (postId: number): Promise<ApiResponse<Post[]>> => {
    const response = await axiosInstance.put<ApiResponse<Post[]>>(
      `/post/sold/${postId}`,
    );
    return response.data;
  },

  unhidePost: async (postId: number): Promise<ApiResponse<Post[]>> => {
    const response = await axiosInstance.put<ApiResponse<Post[]>>(
      `/post/unhide/${postId}`,
    );
    return response.data;
  },

  searchPendingPosts: async (params: {
    keyword?: string;
    page?: number;
    size?: number;
  }): Promise<PaginatedApiResponse<Post[]>> => {
    const response = await axiosInstance.get<PaginatedApiResponse<Post[]>>(
      "/post/pending",
      { params },
    );
    return response.data;
  },
};

export default postAPI;
