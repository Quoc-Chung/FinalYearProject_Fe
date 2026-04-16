
import { HomeHeader } from "@/components/component/home/home-header"
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import { isMockAuthenticated } from "@/lib/mock-auth"
import { HomePage } from "@/pages/home-page"
import { PostDetailPage } from "@/pages/post-detail-page"
import { SignInPage } from "@/pages/sign-in-page"
import { SignUpPage } from "@/pages/sign-up-page"
import "./App.css"

function ProtectedLayout() {
  if (!isMockAuthenticated()) {
    return <Navigate to="/sign-in" replace />
  }

  return (
    <>
      <HomeHeader />
      <Outlet />
    </>
  )
}

function PublicOnlyLayout() {
  if (isMockAuthenticated()) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

function App() {
  return (
    <BrowserRouter>
      <TooltipProvider>
        <div className="dark min-h-screen bg-[#0a0a0b] text-zinc-100">
          <Routes>
            <Route element={<ProtectedLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/post/:postId" element={<PostDetailPage />} />
            </Route>
            <Route element={<PublicOnlyLayout />}>
              <Route path="/sign-in" element={<SignInPage />} />
              <Route path="/sign-up" element={<SignUpPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </TooltipProvider>
    </BrowserRouter>
  )
}

export default App
