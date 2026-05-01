import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export function DangerZoneCard() {
  return (
    <Card className="border-rose-700/40 bg-rose-950/20 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-rose-300">
          <Trash2 className="size-4" />
          Vùng nguy hiểm
        </CardTitle>
        <CardDescription className="text-rose-200/70">
          Các thao tác dưới đây có thể không thể hoàn tác.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button
          type="button"
          variant="outline"
          className="w-full border-rose-600/60 bg-transparent text-rose-300 hover:bg-rose-500/10"
        >
          Đăng xuất tất cả thiết bị
        </Button>
        <Button type="button" className="w-full bg-rose-600 text-white hover:bg-rose-500">
          Yêu cầu xóa tài khoản
        </Button>
      </CardContent>
    </Card>
  )
}
