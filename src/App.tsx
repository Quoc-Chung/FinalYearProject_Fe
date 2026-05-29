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

// Admin pages
import BrandManagement from "@/components/admin/branch/brand-management";
import CategoryManagement from "@/components/admin/category/category-management";
import PostManagement from "@/components/admin/post/post-management";
import UserManagement from "@/components/admin/user/user-management";
import { AdminLayout } from "@/components/layout/admin-layout";
import { AdminPendingPostPage } from "@/pages/admin-pending-post-page";
import { ResponseMessageAdminPage } from "@/pages/response-message-admin-page";
import { ChatWithAdminPage } from "@/pages/chat-with-admin-page";
import AdminReportPage from "@/pages/admin-report-page";

import "./App.css";
import { TokenRefreshGate } from "./components/client/auth/token-refreshgate";
import { ProtectedRoute } from "./components/client/auth/route-guard";
import { HomeHeaderWrapper } from "./components/client/auth/home-header-wrapper";
import { PublicOnlyRoute } from "./components/client/auth/route-guard";
import { AdminRoute } from "./components/client/auth/route-guard";
import { FollowPage } from "./pages/follow-page";
function App() {
  const { resolvedTheme } = useTheme();
  
  return (
    <TokenRefreshGate>
      <BrowserRouter>
        <TooltipProvider>
          <div className={`min-h-screen ${resolvedTheme === 'dark' ? 'dark bg-[#0a0a0b]' : 'light bg-zinc-50'} text-zinc-100 dark:text-zinc-100`}>
            <Routes>
              {/* Protected */}
              <Route element={<ProtectedRoute />}>
                <Route element={<HomeHeaderWrapper />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/hot" element={<HomePage />} />
                  <Route path="/newest" element={<HomePage />} />
                  <Route path="/post-following" element={<FollowPage />} />      
                  <Route
                    path="/category/:categoryId"
                    element={<CategoryPostsPage />}
                  />
                  <Route path="/my-posts" element={<MyPostsPage />} />
                  
                  <Route path="/post/:postId" element={<PostDetailPage />} />
                  <Route path="/messages" element={<MessagesPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/user/:userId" element={<UserPage />} />
                  <Route
                    path="/settings/account"
                    element={<AccountSettingsPage />}
                  />
                  <Route path="/edit-profile" element={<EditProfilePage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/create-post" element={<CreatePostPage />} />
                  <Route path="/edit-post/:postId" element={<CreatePostPage />} />
                  <Route path="/filter" element={<HomePage />} />
                  <Route path="/admin-support" element={<ChatWithAdminPage />} />
                  {/* <Route path="/saved-posts" element={<SavedPostsPage />} /> */}
                  <Route
                    path="/help"
                    element={<HelpGuidePage />}
                  />
                </Route>
              </Route>
              {/* Admin only */}
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminPage />} />
                <Route element={<AdminLayout />}>
                  <Route path="/admin/users" element={<UserManagement />} />
                  <Route path="/admin/categories" element={<CategoryManagement />} />
                  <Route path="/admin/brands" element={<BrandManagement />} />
                  <Route path="/admin/posts" element={<PostManagement />} />
                  <Route path="/admin/reports" element={<AdminReportPage />} />
                  <Route path="/admin/settings" element={<AdminSettingsPage />} />
                </Route>
                <Route path="/admin/posts/pending" element={<AdminPendingPostPage />} />
                <Route path="/admin/messages" element={<ResponseMessageAdminPage />} />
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
        </TooltipProvider>
      </BrowserRouter>
    </TokenRefreshGate>
  );
}

export default App;
