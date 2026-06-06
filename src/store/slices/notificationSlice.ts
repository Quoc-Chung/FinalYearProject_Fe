import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  type Notification,
} from "@/api/notification/notificationAPI";

export interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  currentPage: number;
}

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  hasMore: true,
  currentPage: 0,
};

export const loadNotifications = createAsyncThunk(
  "notification/loadNotifications",
  async ({ page = 0, size = 20 }: { page?: number; size?: number } = {}, { rejectWithValue }) => {
    try {
      return await fetchNotifications({ page, size });
    } catch (error) {
      return rejectWithValue((error as Error).message ?? "Không thể tải thông báo");
    }
  },
);

export const loadUnreadCount = createAsyncThunk(
  "notification/loadUnreadCount",
  async (_, { rejectWithValue }) => {
    try {
      return await fetchUnreadCount();
    } catch (error) {
      return rejectWithValue((error as Error).message ?? "Không thể tải số thông báo chưa đọc");
    }
  },
);

export const markAsRead = createAsyncThunk(
  "notification/markAsRead",
  async (notificationId: number, { rejectWithValue }) => {
    try {
      return await markNotificationAsRead(notificationId);
    } catch (error) {
      return rejectWithValue((error as Error).message ?? "Không thể đánh dấu đã đọc");
    }
  },
);

export const markAllAsRead = createAsyncThunk(
  "notification/markAllAsRead",
  async (_, { rejectWithValue }) => {
    try {
      return await markAllNotificationsAsRead();
    } catch (error) {
      return rejectWithValue((error as Error).message ?? "Không thể đánh dấu tất cả đã đọc");
    }
  },
);

const notificationSlice = createSlice({
  name: "notification",
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Notification>) => {
      const exists = state.notifications.some(
        (n) => n.notificationId === action.payload.notificationId,
      );
      if (!exists) {
        state.notifications.unshift(action.payload);
        state.unreadCount += 1;
      }
    },
    addAdminNotification: (state, action: PayloadAction<Notification>) => {
      const exists = state.notifications.some(
        (n) => n.notificationId === action.payload.notificationId,
      );
      if (!exists) {
        state.notifications.unshift(action.payload);
        state.unreadCount += 1;
      }
    },
    setUnreadCount: (state, action: PayloadAction<number>) => {
      state.unreadCount = action.payload;
    },
    clearNotifications: (state) => {
      state.notifications = [];
      state.currentPage = 0;
      state.hasMore = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadNotifications.pending, (state) => {
        if (state.currentPage === 0) {
          state.isLoading = true;
        } else {
          state.isLoadingMore = true;
        }
        state.error = null;
      })
      .addCase(loadNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isLoadingMore = false;
        if (state.currentPage === 0) {
          state.notifications = action.payload.content;
        } else {
          state.notifications.push(...action.payload.content);
        }
        state.hasMore = !action.payload.last;
        state.currentPage = action.payload.number + 1;
      })
      .addCase(loadNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.isLoadingMore = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(loadUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      });

    builder
      .addCase(markAsRead.fulfilled, (state, action) => {
        const index = state.notifications.findIndex(
          (n) => n.notificationId === action.payload.notificationId,
        );
        if (index !== -1) {
          state.notifications[index].isRead = true;
          if (state.unreadCount > 0) {
            state.unreadCount -= 1;
          }
        }
      });

    builder
      .addCase(markAllAsRead.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(markAllAsRead.fulfilled, (state) => {
        state.isLoading = false;
        state.notifications = state.notifications.map((n) => ({ ...n, isRead: true }));
        state.unreadCount = 0;
      })
      .addCase(markAllAsRead.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { addNotification, addAdminNotification, setUnreadCount, clearNotifications } =
  notificationSlice.actions;
export default notificationSlice.reducer;
