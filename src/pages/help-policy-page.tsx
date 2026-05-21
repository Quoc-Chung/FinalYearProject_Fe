import { ArrowLeft, Ban, FileText, Scale, Shield, UserX } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { HelpSupportShell } from "@/components/client/home/help-support-shell"
import { Button } from "@/components/ui/button"
import {
  PolicyRulesCard,
  SafetyChecklist,
  HelpNavigationCards,
} from "@/components/client/help"

const rules = [
  {
    icon: FileText,
    title: "Thông tin trung thực",
    text: "Không đăng hàng giả, mô tả sai lệch hoặc dùng ảnh lấy từ nguồn khác mà không phải sản phẩm thật.",
  },
  {
    icon: Ban,
    title: "Hành vi bị cấm",
    text: "Lừa đảo, yêu cầu chuyển khoản trước khi giao hàng mà không có bằng chứng, spam quảng cáo trái phép.",
  },
  {
    icon: UserX,
    title: "Xử lý vi phạm",
    text: "Tài khoản có thể bị cảnh báo, hạn chế đăng bài hoặc khóa vĩnh viễn tùy mức độ.",
  },
  {
    icon: Scale,
    title: "Giải quyết tranh chấp",
    text: "Ưu tiên thỏa thuận giữa hai bên. Bạn có thể gửi bằng chứng chat và giao dịch để đội ngũ hỗ trợ xem xét.",
  },
]

const safetyTips = [
  "Gặp tại nơi công cộng, ban ngày.",
  "Kiểm tra máy kỹ trước khi thanh toán.",
  "Không chia sẻ mã OTP hay mật khẩu.",
  "Báo cáo ngay nếu nghi ngờ lừa đảo.",
]

export function HelpPolicyPage() {
  const navigate = useNavigate()

  return (
    <HelpSupportShell activeHelpLabel="Chính sách & An toàn">
      <div className="mx-auto max-w-[820px] space-y-6 pb-8">
        <Button
          variant="ghost"
          className="-ml-2 rounded-full text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-1 size-4" />
          Quay lại
        </Button>

        <div className="rounded-2xl border border-blue-500/25 bg-linear-to-br from-blue-500/15 via-zinc-900 to-zinc-950 p-6">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
            <Shield className="size-3.5" />
            Chính sách
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Chính sách & an toàn giao dịch</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Nguyên tắc vận hành và các lưu ý giúp cộng đồng Techcycle giao dịch minh bạch, có trách nhiệm.
          </p>
        </div>

        <PolicyRulesCard rules={rules} />

        <SafetyChecklist tips={safetyTips} />

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="border-zinc-700 bg-zinc-900"
            onClick={() => navigate("/help/huong-dan-mua-ban")}
          >
            Hướng dẫn mua / bán
          </Button>
          <Button className="bg-zinc-100 text-zinc-900 hover:bg-zinc-300" onClick={() => navigate("/help/phan-hoi-bao-loi")}>
            Báo lỗi / góp ý
          </Button>
        </div>
      </div>
    </HelpSupportShell>
  )
}
