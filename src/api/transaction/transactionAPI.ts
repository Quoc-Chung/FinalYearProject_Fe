import axiosInstance from "@/api/axiosInstance";

export interface MarkSoldRequest {
  postId: number;
  buyerId: number;
}

export interface TransactionResponse {
  transactionId: number;
  postId: number;
  postTitle: string;
  thumbnailUrl: string | null;
  price: number;
  sellerId: number;
  sellerName: string;
  buyerId: number;
  buyerName: string;
  status: string;
  sellerReviewed: boolean;
  buyerReviewed: boolean;
  canReview: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  status: {
    code: string;
    message: string;
    label: string;
  };
  data: T;
  page: PageInfo | null;
  extraData: Record<string, unknown>;
}

export interface PageInfo {
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
  current_page: number;
  total_elements: number;
}

const transactionAPI = {
  /**
   * Đánh dấu bài viết đã bán
   * POST /api/transactions/mark-sold
   */
  markAsSold: async (request: MarkSoldRequest): Promise<ApiResponse<TransactionResponse[]>> => {
    const response = await axiosInstance.post<ApiResponse<TransactionResponse[]>>(
      "/transactions/mark-sold",
      request
    );
    return response.data;
  },

  /**
   * Lấy danh sách giao dịch của tôi
   * GET /api/transactions/my
   */
  getMyTransactions: async (
    page: number = 0,
    size: number = 20
  ): Promise<ApiResponse<TransactionResponse[]>> => {
    const response = await axiosInstance.get<ApiResponse<TransactionResponse[]>>(
      `/transactions/my?page=${page}&size=${size}`
    );
    return response.data;
  },
};

export default transactionAPI;
