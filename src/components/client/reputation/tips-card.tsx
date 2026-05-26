import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Sparkles, CalendarRange, ShieldCheck } from "lucide-react"

export function TipsCard() {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Mẹo tăng uy tín</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-xs text-zinc-400">
        <p className="flex items-start gap-2">
          <Sparkles className="mt-0.5 size-3.5 text-emerald-400" />
          Cập nhật mô tả thật chi tiết và đăng ảnh thật sản phẩm.
        </p>
        <p className="flex items-start gap-2">
          <CalendarRange className="mt-0.5 size-3.5 text-sky-400" />
          Duy trì phản hồi tin nhắn nhanh trong 7 ngày liên tiếp.
        </p>
        <p className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 size-3.5 text-amber-400" />
          Tránh hủy giao dịch đột ngột để không bị trừ điểm đánh giá.
        </p>
      </CardContent>
    </Card>
  )
}
