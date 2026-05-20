import axiosInstance from "@/api/axiosInstance";

export interface PresignedUrlResponse {
  presignedUrl: string;
  objectKey: string;
  publicUrl: string;
  expiresInSeconds: number;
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

const mediaAPI = {
  getPresignedUrl: async (
    fileName: string,
    mimeType: string
  ): Promise<ApiResponse<PresignedUrlResponse[]>> => {
    const response = await axiosInstance.get<ApiResponse<PresignedUrlResponse[]>>(
      "/media/presigned-url",
      {
        params: { fileName, mimeType },
      }
    );
    return response.data;
  },

  getCommentPresignedUrl: async (
    fileName: string,
    mimeType: string,
    commentId: number
  ): Promise<ApiResponse<PresignedUrlResponse[]>> => {
    const response = await axiosInstance.get<ApiResponse<PresignedUrlResponse[]>>(
      "/media/comment/presigned-url",
      {
        params: { fileName, mimeType, commentId },
      }
    );
    return response.data;
  },
  uploadToPresignedUrl: async (
    presignedUrl: string,
    file: File | Blob,
    mimeType: string
  ): Promise<void> => {
    await fetch(presignedUrl, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": mimeType },
    });
  },
};



export default mediaAPI;
