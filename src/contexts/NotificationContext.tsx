import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { TransactionNotificationData } from "@/api/notification/notificationAPI";
import { ReviewUserDialog } from "@/components/client/review/review-user-dialog";

interface ReviewDialogState {
  open: boolean;
  userToReview: {
    userId: number;
    fullName: string;
    avatarUrl: string | null;
  } | null;
  role: "BUYER" | "SELLER";
  postTitle: string;
}

interface NotificationContextType {
  openReviewDialog: (data: TransactionNotificationData) => void;
  closeReviewDialog: () => void;
}

let _openReviewDialogExternal: ((data: TransactionNotificationData) => void) | null = null;

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [reviewDialog, setReviewDialog] = useState<ReviewDialogState>({
    open: false,
    userToReview: null,
    role: "BUYER",
    postTitle: "",
  });

  const openReviewDialog = useCallback((data: TransactionNotificationData) => {
   
    if (!data.canReview || data.role !== "BUYER") {
      return;
    }

    // Người mua đang review người bán
    setReviewDialog({
      open: true,
      userToReview: {
        userId: data.sellerId!,
        fullName: data.sellerName!,
        avatarUrl: data.sellerAvatarUrl ?? null,
      },
      role: "BUYER",
      postTitle: data.postTitle,
    });
  }, []);

  const closeReviewDialog = useCallback(() => {
    setReviewDialog((prev) => ({ ...prev, open: false }));
  }, []);

  _openReviewDialogExternal = openReviewDialog;

  return (
    <NotificationContext.Provider value={{ openReviewDialog, closeReviewDialog }}>
      {children}
      <ReviewUserDialog
        open={reviewDialog.open}
        onOpenChange={(open) => {
          if (!open) closeReviewDialog();
        }}
        userToReview={reviewDialog.userToReview}
        role={reviewDialog.role}
        postTitle={reviewDialog.postTitle}
      />
    </NotificationContext.Provider>
  );
}

export function triggerReviewDialogFromNotification(data: TransactionNotificationData) {
  if (_openReviewDialogExternal) {
    _openReviewDialogExternal(data);
  }
}

export function useNotificationContext() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotificationContext must be used within NotificationProvider");
  }
  return context;
}
