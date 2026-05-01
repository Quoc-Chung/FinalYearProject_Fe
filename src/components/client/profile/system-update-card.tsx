import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, CircleAlert } from "lucide-react"

type UserStatus = "ACTIVE" | "LOCKED" | "BANNED"

interface SystemUpdateCardProps {
  currentUser: {
    updatedAt: string
  }
}

export function SystemUpdateCard({ currentUser }: SystemUpdateCardProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Cập nhật hệ thống</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-zinc-400">
        <p className="flex items-start gap-2">
          <CheckCircle2 className="mt-0.5 size-4 text-emerald-400" />
          Hồ sơ được cập nhật lần cuối: {currentUser.updatedAt ? new Date(currentUser.updatedAt).toLocaleString("vi-VN") : "N/A"}
        </p>
        <p className="flex items-start gap-2">
          <CircleAlert className="mt-0.5 size-4 text-amber-400" />
          Nếu sai thông tin liên hệ, vui lòng chỉnh sửa trong phần cài đặt tài khoản.
        </p>
      </CardContent>
    </Card>
  )
}
