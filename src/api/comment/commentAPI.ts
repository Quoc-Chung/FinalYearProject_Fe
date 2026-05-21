import axiosInstance from "@/api/axiosInstance";
import type { ReactionType } from "@/api/reaction/reactionAPI";

export type CommentMedia = {
  imageId?: number;
  mediaType?: string;
  publicUrl: string;
  thumbnailUrl?: string | null;
  sortOrder?: number | null;
  width?: number;
  height?: number;
  duration?: number;
};

export type CommentMediaUpload = {
  objectKey: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  width?: number;
  height?: number;
  thumbnailKey?: string;
};

export type CommentResponse = {
  commentId?: number;
  userNameComment: string;
  userAvatarUrl: string;
  content: string;
  countReactionComent: number;
  userReactionComment: ReactionType | null;
  mediaInfoList: CommentMedia[] | null;
  commentChildrenResponse: CommentResponse[] | null;
  createdAt?: string;
  updatedAt?: string;
};

type StatusInfo = {
  code: string | number;
  message: string;
  label: string;
};

export type ApiCommentResponse = {
  status: StatusInfo;
  data: CommentResponse | CommentResponse[] | null;
  page: unknown | null;
  extraData: Record<string, unknown>;
};

export type CommentCountResponse = {
  status: StatusInfo;
  data: number;
  page: unknown | null;
  extraData: Record<string, unknown>;
};

export function isSuccess(res: ApiCommentResponse): boolean {
  const code = res.status?.code;
  return code === "200" || code === 200;
}

export function extractData<T>(res: ApiCommentResponse): T | null {
  if (res.data === null) return null;
  // Backend wraps data in nested array: data: [[...]] for list endpoints
  if (Array.isArray(res.data) && Array.isArray(res.data[0])) {
    return (res.data[0] as T) ?? null;
  }
  if (Array.isArray(res.data)) {
    return res.data as T;
  }
  return res.data as T;
}

const commentAPI = {
  createComment: async (payload: {
    postId: number;
    content: string;
    commentParentId?: number | null;
    mediaList?: CommentMediaUpload[];
  }): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.post<ApiCommentResponse>(
      "/comments",
      payload,
    );
    return response.data;
  },

  updateComment: async (
    commentId: number,
    payload: {
      postId: number;
      content: string;
      commentParentId?: number | null;
      mediaList?: CommentMediaUpload[];
    },
  ): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.put<ApiCommentResponse>(
      `/comments/${commentId}`,
      payload,
    );
    return response.data;
  },

  deleteComment: async (commentId: number): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.delete<ApiCommentResponse>(
      `/comments/${commentId}`,
    );
    return response.data;
  },

  hideComment: async (commentId: number): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.put<ApiCommentResponse>(
      `/comments/${commentId}/hide`,
    );
    return response.data;
  },

  showComment: async (commentId: number): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.put<ApiCommentResponse>(
      `/comments/${commentId}/show`,
    );
    return response.data;
  },

  pinComment: async (commentId: number): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.put<ApiCommentResponse>(
      `/comments/${commentId}/pin`,
    );
    return response.data;
  },

  unpinComment: async (commentId: number): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.put<ApiCommentResponse>(
      `/comments/${commentId}/unpin`,
    );
    return response.data;
  },

  reactToComment: async (
    commentId: number,
    reactionType: ReactionType,
  ): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.post<ApiCommentResponse>(
      `/comments/${commentId}/react?reactionType=${reactionType}`,
    );
    return response.data;
  },

  removeReactionFromComment: async (
    commentId: number,
  ): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.delete<ApiCommentResponse>(
      `/comments/${commentId}/react`,
    );
    return response.data;
  },

  getComment: async (commentId: number): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.get<ApiCommentResponse>(
      `/comments/${commentId}`,
    );
    return response.data;
  },

  getPostComments: async (
    postId: number,
  ): Promise<ApiCommentResponse> => {
    const response = await axiosInstance.get<ApiCommentResponse>(
      `/comments/post/${postId}`,
    );
    return response.data;
  },

  getPostCommentCount: async (
    postId: number,
  ): Promise<CommentCountResponse> => {
    const response = await axiosInstance.get<CommentCountResponse>(
      `/comments/post/${postId}/count`,
    );
    return response.data;
  },

  // Helpers
  isSuccess,
  extractData,
};

export default commentAPI;
