import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

interface MyPostsHeaderProps {
  onCreatePost?: () => void
}

export function MyPostsHeader({ onCreatePost }: MyPostsHeaderProps) {
  return (
    <div
      id="tao-bai-dang"
      className="rounded-2xl border border-zinc-800 bg-linear-to-br from-zinc-900/95 to-zinc-950 p-5 shadow-[0_12px_30px_-22px_rgba(0,0,0,0.8)]"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-50">Bài đăng của tôi</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Quản lý tin đang hiển thị, đã bán và đã ẩn — dữ liệu demo cho tài khoản{" "}
            <span className="font-medium text-zinc-200">TechCũ</span>.
          </p>
        </div>
        <Button
          type="button"
          className="shrink-0 rounded-xl bg-emerald-600 px-5 text-white hover:bg-emerald-500"
          onClick={onCreatePost}
        >
          <Plus className="mr-2 size-4" />
          Đăng bài mới
        </Button>
      </div>
    </div>
  )
}
