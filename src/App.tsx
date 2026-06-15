import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useTheme } from "next-themes";

import { HomePage } from "@/pages/home-page";
import { SignInPage } from "@/pages/sign-in-page";
import { SignUpPage } from "@/pages/sign-up-page";
import { AdminPage } from "@/pages/admin-page";
import { MessagesPage } from "@/pages/messages-page";
import { ProfilePage } from "@/pages/profile-page";
import { UserPage } from "@/pages/user-page";
import { MyPostsPage } from "@/pages/my-posts-page";
import { PostDetailPage } from "@/pages/post-detail-page";
import { CategoryPostsPage } from "@/pages/category-posts-page";
import { AccountSettingsPage } from "@/pages/account-settings-page";
import { AdminSettingsPage } from "@/pages/admin-settings-page";
import { HelpGuidePage } from "@/pages/help-guide-page";
import { SocialCallbackPage } from "@/pages/social-callback-page";
import { ForgotPasswordPage } from "@/pages/forgot-password-page";
import { ResetPasswordPage } from "@/pages/reset-password-page";
import { CreatePostPage } from "@/pages/create-post-page";
import { EditProfilePage } from "@/pages/edit-profile-page";
import NotificationsPage from "@/pages/notifications-page";
import TransactionsPage from "@/pages/transactions-page";

// Admin pages
import { AdminLayout } from "@/components/layout/admin-layout";
import { AdminPendingPostPage } from "@/pages/admin-pending-post-page";
import { AdminPostPage } from "@/pages/admin-post-page";
import { AdminBrandManagementPage } from "@/pages/admin-brand-page";
import { AdminCategoryManagementPage } from "@/pages/admin-category-page";
import { ResponseMessageAdminPage } from "@/pages/response-message-admin-page";
import { ChatWithAdminPage } from "@/pages/chat-with-admin-page";
import AdminReportPage from "@/pages/admin-report-page";
import { AdminCategoryReportPage } from "@/pages/admin-report-category-page";
import AdminAppealPage from "@/pages/admin-appeal-page";
import UserManagement from "@/components/admin/user/user-management";

import "./App.css";
import { TokenRefreshGate } from "./components/client/auth/token-refreshgate";
import { ClientLayout } from "@/components/layout/client-layout";
import { ClientLayoutPublic } from "@/components/layout/client-layout-public";
import { ProtectedRoute, PublicRoute, PublicOnlyRoute, AdminRoute } from "./components/client/auth/route-guard";
import { HomeHeaderWrapper } from "./components/client/auth/home-header-wrapper";
import { FollowPage } from "./pages/follow-page";
import AdminResolveReportPage from "./pages/admin-resolve-report-page";

function AppContent() {
  const { resolvedTheme } = useTheme();
  
  return (
    <div className={`min-h-screen ${resolvedTheme === 'dark' ? 'dark bg-[#0a0a0b]' : 'bg-zinc-50'}`}>
      <Routes>
        {/* Public client pages - accessible without login */}
        <Route element={<HomeHeaderWrapper />}>
          <Route element={<ClientLayoutPublic />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/hot" element={<HomePage />} />
            <Route path="/newest" element={<HomePage />} />
            <Route path="/category/:categoryId" element={<CategoryPostsPage />} />
            <Route path="/user/:userId" element={<UserPage />} />
            <Route path="/help" element={<HelpGuidePage />} />
          </Route>
        </Route>

        {/* Protected client pages - require login */}
        <Route element={<ProtectedRoute />}>
          <Route element={<HomeHeaderWrapper />}>
            <Route element={<ClientLayout />}>
              <Route path="/post/:postId" element={<PostDetailPage />} />
              <Route path="/post-following" element={<FollowPage />} />
              <Route path="/my-posts" element={<MyPostsPage />} />
              <Route path="/messages" element={<MessagesPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/settings/account" element={<AccountSettingsPage />} />
              <Route path="/edit-profile" element={<EditProfilePage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/create-post" element={<CreatePostPage />} />
              <Route path="/edit-post/:postId" element={<CreatePostPage />} />
              <Route path="/filter" element={<HomePage />} />
              <Route path="/admin-support" element={<ChatWithAdminPage />} />
            </Route>
          </Route>
        </Route>

        {/* Admin only */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminPage />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/categories" element={<AdminCategoryManagementPage />} />
            <Route path="/admin/brands" element={<AdminBrandManagementPage />} />
            <Route path="/admin/posts" element={<AdminPostPage />} />
            <Route path="/admin/reports" element={<AdminReportPage />} />
            <Route path="/admin/appeals" element={<AdminAppealPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="/admin/pending" element={<AdminPendingPostPage />} />
            <Route path="/admin/messages" element={<ResponseMessageAdminPage />} />
            <Route path="/admin/resolve-reports" element={<AdminResolveReportPage />} />
            <Route path="/admin/report-categories" element={<AdminCategoryReportPage />} />
          </Route>
        </Route>

        {/* Public only */}
        <Route element={<PublicOnlyRoute />}>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/sign-up" element={<SignUpPage />} />
        </Route>

        {/* Public free */}
        <Route path="/auth/callback" element={<SocialCallbackPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <TokenRefreshGate>
      <BrowserRouter>
        <TooltipProvider>
          <AppContent />
        </TooltipProvider>
      </BrowserRouter>
    </TokenRefreshGate>
  );
}

export default App;
