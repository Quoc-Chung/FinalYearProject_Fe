import { Card, CardContent } from "@/components/ui/card"
import { ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router-dom"
import { MessageCircle } from "lucide-react"

export function HelpSupportBanner() {
  const navigate = useNavigate()

  return (
    <Card className="border-zinc-800 bg-zinc-950/60">
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-zinc-800">
            <ShieldCheck className="size-5 text-zinc-300" />
          </div>
          <div>
            <p className="font-semibold text-zinc-100">Cần hỗ trợ thêm?</p>
            <p className="mt-1 text-sm text-zinc-500">
              Xem chính sách an toàn hoặc gửi phản hồi cho đội ngũ vận hành.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="border-zinc-700 bg-zinc-900 text-zinc-200"
            onClick={() => navigate("/help/chinh-sach-an-toan")}
          >
            Chính sách & an toàn
          </Button>
          <Button
            className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300"
            onClick={() => navigate("/help/phan-hoi-bao-loi")}
          >
            <MessageCircle className="mr-1 size-4" />
            Phản hồi
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
