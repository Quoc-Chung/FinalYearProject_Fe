import PostManagement from "@/components/admin/post/post-management"

export function AdminPostPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Quản lý bài đăng</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Trang quản lý bài đăng
        </p>
      </div>
      <PostManagement />
    </div>
  )
}
