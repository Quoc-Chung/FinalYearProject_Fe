import axiosInstance from "@/api/axiosInstance";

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
  lastMessage:
    | string
    | { content: string | null; messageType: string | null }
    | null;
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
  messageType: string | null;
  attachments: AttachmentResponse[] | null;
  createdAt: string;
}

export interface AttachmentResponse {
  attachmentId: number | null;
  mediaType: string;
  objectKey: string;
  url: string;
  mimeType: string;
  fileSize: number;
}

const adminConversationAPI = {
  /**
   * Lấy tất cả cuộc trò chuyện của admin.
   * GET /api/conversations/list (tự phân biệt admin/user)
   */
  getMyConversations: async (
    page: number = 0,
    size: number = 50,
  ): Promise<ApiResponse<ConversationResponse[]>> => {
    const response = await axiosInstance.get<
      ApiResponse<ConversationResponse[]>
    >(`/conversations/list?page=${page}&size=${size}`);
    return response.data;
  },

  /**
   * Lấy tất cả cuộc trò chuyện cho admin (tất cả admin).
   * GET /api/conversations/admin/all
   */
  getAllConversations: async (
    page: number = 0,
    size: number = 50,
  ): Promise<ApiResponse<ConversationResponse[]>> => {
    const response = await axiosInstance.get<
      ApiResponse<ConversationResponse[]>
    >(`/conversations/admin/all?page=${page}&size=${size}`);
    return response.data;
  },

  /**
   * Lấy tin nhắn trong một cuộc trò chuyện cho admin.
   * GET /api/conversations/admin/messages/{conversationId}
   */
  getMessages: async (
    conversationId: number,
    page: number = 0,
    size: number = 100,
  ): Promise<ApiResponse<ChatMessageResponse[]>> => {
    const response = await axiosInstance.get<
      ApiResponse<ChatMessageResponse[]>
    >(
      `/message-admin/admin/messages/${conversationId}?page=${page}&size=${size}`,
    );
    return response.data;
  },

  /**
   * Đếm số tin nhắn chưa đọc cho admin.
   * GET /api/conversations/admin/unread-count
   */
  getUnreadCount: async (): Promise<ApiResponse<number>> => {
    const response = await axiosInstance.get<ApiResponse<number>>(
      "/conversations/admin/unread-count",
    );
    return response.data;
  },

  /**
   * Gửi tin nhắn từ admin.
   * POST /api/conversations/admin/send/{conversationId}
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
    },
  ): Promise<ApiResponse<ChatMessageResponse>> => {
    const response = await axiosInstance.post<ApiResponse<ChatMessageResponse>>(
      `/conversations/admin/send/${conversationId}`,
      data,
    );
    return response.data;
  },
};

export default adminConversationAPI;
