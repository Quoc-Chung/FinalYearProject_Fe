import axiosInstance from "@/api/axiosInstance";

// ==================== INTERFACES ====================

export interface ParticipantInfo {
  userId: number;
  fullName: string;
  avatarUrl: string | null;
  isOnline: boolean;
}

export interface ConversationResponse {
  conversationId: number;
  creator: ParticipantInfo;
  participants: ParticipantInfo[];
  lastMessage: string | { content: string | null; messageType: string | null } | null;
  lastMessageAt: string | null;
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

export interface ChatMessageResponse {
  messageId: number;
  conversationId: number;
  senderId: number;
  senderName: string;
  senderAvatar: string | null;
  content: string | null;
  attachmentUrl: string | null;
  attachmentType: string | null;
  attachments?: Array<{
    attachmentId: number | null;
    mediaType: string;
    objectKey: string;
    url: string;
    mimeType: string;
    fileSize: number;
  }> | null;
  createdAt: string;
  readAt: string | null;
}

// ==================== API ====================

const conversationAPI = {
  /**
   * Tạo cuộc trò chuyện mới với một người dùng khác.
   * POST /api/conversations
   * Backend trả về: { data: [ConversationResponse] }
   * @param participantId - ID của người dùng muốn bắt đầu cuộc trò chuyện
   */
  create: async (
    participantId: number
  ): Promise<ApiResponse<ConversationResponse[]>> => {
    const response = await axiosInstance.post<
      ApiResponse<ConversationResponse[]>
    >("/conversations", { participantId });
    return response.data;
  },

  /**
   * Lấy danh sách tất cả cuộc trò chuyện của người dùng hiện tại.
   * GET /api/conversations/list
   * Backend trả về: { data: [ConversationResponse] }
   * @param page - Trang hiện tại (mặc định: 0)
   * @param size - Số lượng conversations mỗi trang (mặc định: 20)
   */
  getAllConversations: async (
    page: number = 0,
    size: number = 20
  ): Promise<ApiResponse<ConversationResponse[]>> => {
    const params = new URLSearchParams();
    params.append("page", String(page));
    params.append("size", String(size));

    const response = await axiosInstance.get<
      ApiResponse<ConversationResponse[]>
    >(`/conversations/list?${params.toString()}`);
    return response.data;
  },

  /**
   * Kiểm tra xem đã tồn tại cuộc trò chuyện giữa người dùng hiện tại
   * và người dùng có targetUserId chưa.
   * GET /api/conversations/check/{targetUserId}
   * Backend trả về: { data: [ConversationResponse] } - array chứa conversation hoặc rỗng
   * @param targetUserId - ID của người dùng cần kiểm tra
   * @returns Array chứa thông tin cuộc trò chuyện nếu tồn tại, array rỗng nếu chưa có
   */
  checkExists: async (
    targetUserId: number
  ): Promise<ApiResponse<ConversationResponse[]>> => {
    const response = await axiosInstance.get<
      ApiResponse<ConversationResponse[]>
    >(`/conversations/check/${targetUserId}`);
    return response.data;
  },

  /**
   * Lấy danh sách tin nhắn trong một cuộc trò chuyện.
   * GET /api/conversations/messages/{conversationId}
   * Backend trả về: { data: [ConversationResponse] } - NOTE: Backend đang trả về conversation info thay vì messages
   * @param conversationId - ID của cuộc trò chuyện
   * @param page - Trang hiện tại (mặc định: 0)
   * @param size - Số lượng tin nhắn mỗi trang (mặc định: 100)
   */
  getMessages: async (
    conversationId: number,
    page: number = 0,
    size: number = 100
  ): Promise<ApiResponse<ConversationResponse[]>> => {
    const params = new URLSearchParams();
    params.append("page", String(page));
    params.append("size", String(size));

    const response = await axiosInstance.get<
      ApiResponse<ConversationResponse[]>
    >(`/conversations/messages/${conversationId}?${params.toString()}`);
    return response.data;
  },

  /**
   * Tạo hoặc lấy cuộc trò chuyện với admin.
   * POST /api/conversations/with-admin
   * Backend trả về: { data: [ConversationResponse] }
   * NOTE: Sửa lại để xử lý cả single object và array
   */
  createWithAdmin: async (): Promise<ApiResponse<ConversationResponse[]>> => {
    const response = await axiosInstance.post<
      ApiResponse<ConversationResponse | ConversationResponse[]>
    >("/conversations/with-admin");
    // Backend có thể trả về single object hoặc array, chuẩn hóa về array
    const data = response.data.data;
    return {
      ...response.data,
      data: Array.isArray(data) ? data : [data]
    };
  },

  /**
   * Gửi tin nhắn.
   * POST /api/conversations/send/{conversationId}
   */
  sendMessage: async (
    conversationId: number,
    data: {
      messageType: "TEXT" | "FILE";
      content?: string;
      attachments?: Array<{
        objectKey: string;
        fileName: string;
        mimeType: string;
        fileSize: number;
      }>;
    }
  ): Promise<ApiResponse<ChatMessageResponse>> => {
    const response = await axiosInstance.post<ApiResponse<ChatMessageResponse>>(
      `/conversations/send/${conversationId}`,
      data
    );
    return response.data;
  },
};

export default conversationAPI;
