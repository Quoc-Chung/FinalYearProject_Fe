import axiosInstance from "@/api/axiosInstance";

// ==================== INTERFACES ====================

export interface PresignedUrlResponse {
  presignedUrl: string;
  objectKey: string;
  publicUrl: string | null;
  expiresInSeconds: number | null;
}

export interface ApiResponse<T> {
  status: {
    code: string;
    message: string;
    label: string;
  };
  data: T;
  page: null;
  extraData: Record<string, unknown>;
}

// ==================== API ====================

const messageAPI = {
  /**
   * Lấy presigned URL để upload file lên MinIO/S3.
   * GET /api/chat/uploads/presigned-url
   * @param fileName - Tên file cần upload
   * @param mimeType - MIME type của file (vd: image/jpeg, image/png)
   * @param type - Loại file: images, documents, videos
   */
  getPresignedUrl: async (
    fileName: string,
    mimeType: string,
    type: "images" | "documents" | "videos"
  ): Promise<ApiResponse<[PresignedUrlResponse]>> => {
    const params = new URLSearchParams();
    params.append("fileName", fileName);
    params.append("mimeType", mimeType);
    params.append("type", type);

    const response = await axiosInstance.get<
      ApiResponse<[PresignedUrlResponse]>
    >(`/chat/uploads/presigned-url?${params.toString()}`);
    return response.data;
  },

  /**
   * Upload file lên presigned URL.
   * PUT {presignedUrl}
   * @param presignedUrl - URL đã nhận được từ getPresignedUrl
   * @param file - File cần upload
   * @param mimeType - MIME type của file
   */
  uploadToPresignedUrl: async (
    presignedUrl: string,
    file: File,
    mimeType: string
  ): Promise<void> => {
    await fetch(presignedUrl, {
      method: "PUT",
      headers: {
        "Content-Type": mimeType,
      },
      body: file,
    });
  },
};

export default messageAPI;
