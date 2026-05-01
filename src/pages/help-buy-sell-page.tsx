import { ArrowLeft, BadgeCheck, Handshake, MessageCircle, PackageSearch, ShieldCheck } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { HelpSupportShell } from "@/components/client/home/help-support-shell"
import { Button } from "@/components/ui/button"
import {
  HelpGuideCard,
  HelpSupportBanner,
} from "@/components/client/help"

const buySteps = [
  {
    title: "Tìm và so sánh",
    body: "Đọc kỹ mô tả, ảnh thật, giá thị trường. Ưu tiên người bán có uy tín và phản hồi nhanh.",
  },
  {
    title: "Trao đổi rõ ràng",
    body: "Hỏi serial, tình trạng pin, phụ kiện, bảo hành. Nhắn tin ngay trên Techcycle để lưu lịch sử.",
  },
  {
    title: "Gặp mặt kiểm tra",
    body: "Luôn test máy tại chỗ: màn hình, Face ID, loa, camera. Đồng ý giá sau khi kiểm tra xong.",
  },
  {
    title: "Thanh toán an toàn",
    body: "Ưu tiên tiền mặt hoặc chuyển khoản khi đã nhận hàng. Tránh cọc trước khi gặp nếu chưa tin tưởng.",
  },
]

const sellSteps = [
  {
    title: "Đăng bài trung thực",
    body: "Ảnh rõ, mô tả đúng tình trạng, giá hợp lý. Ghi rõ bảo hành và phụ kiện đi kèm.",
  },
  {
    title: "Phản hồi nhanh",
    body: "Trả lời tin nhắn trong vài giờ giúp tăng uy tín và tỉ lệ chốt đơn.",
  },
  {
    title: "Giao dịch minh bạch",
    body: "Cho người mua test đầy đủ, có thể quay video khi bàn giao để tránh hiểu nhầm.",
  },
  {
    title: "Sau bán hỗ trợ",
    body: "Giữ lịch sử chat. Hỗ trợ đổi trả trong khung thời gian đã thỏa thuận nếu có lỗi.",
  },
]

export function HelpBuySellPage() {
  const navigate = useNavigate()

  return (
    <HelpSupportShell activeHelpLabel="Hướng dẫn mua / bán">
      <div className="mx-auto max-w-[820px] space-y-6 pb-8">
        <Button
          variant="ghost"
          className="-ml-2 rounded-full text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-1 size-4" />
          Quay lại
        </Button>

        <div className="rounded-2xl border border-emerald-500/25 bg-linear-to-br from-emerald-500/15 via-zinc-900 to-zinc-950 p-6">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Handshake className="size-3.5" />
            Hướng dẫn
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Mua & bán an toàn trên Techcycle</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Quy trình gợi ý giúp bạn giảm rủi ro, giao dịch nhanh và giữ uy tín trong cộng đồng.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <HelpGuideCard
            title="Người mua"
            icon={PackageSearch}
            iconColor="text-emerald-300"
            steps={buySteps}
          />
          <HelpGuideCard
            title="Người bán"
            icon={BadgeCheck}
            iconColor="text-amber-300"
            steps={sellSteps}
          />
        </div>

        <HelpSupportBanner />
      </div>
    </HelpSupportShell>
  )
}
