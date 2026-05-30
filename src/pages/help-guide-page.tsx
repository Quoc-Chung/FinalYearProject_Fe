import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  Bug,
  FileText,
  Handshake,
  PackageSearch,
  Scale,
  Shield,
  ShieldCheck,
  UserX,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LeftSidebar } from "@/components/layout/left-sidebar-client";
import { RightSidebarHelp } from "@/components/client/help/right-sidebar-help";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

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
];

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
];

const rules = [
  {
    icon: FileText,
    title: "Thông tin trung thực",
    text: "Không đăng hàng giả, mô tả sai lệch hoặc dùng ảnh lấy từ nguồn khác mà không phải sản phẩm thật.",
    iconColor: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-100 dark:bg-blue-500/15",
    borderColor: "border-blue-500/25",
  },
  {
    icon: Ban,
    title: "Hành vi bị cấm",
    text: "Lừa đảo, yêu cầu chuyển khoản trước khi giao hàng mà không có bằng chứng, spam quảng cáo trái phép.",
    iconColor: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-100 dark:bg-red-500/15",
    borderColor: "border-red-500/25",
  },
  {
    icon: UserX,
    title: "Xử lý vi phạm",
    text: "Tài khoản có thể bị cảnh báo, hạn chế đăng bài hoặc khóa vĩnh viễn tùy mức độ.",
    iconColor: "text-amber-600 dark:text-amber-400",
    bgColor: "bg-amber-100 dark:bg-amber-500/15",
    borderColor: "border-amber-500/25",
  },
  {
    icon: Scale,
    title: "Giải quyết tranh chấp",
    text: "Ưu tiên thỏa thuận giữa hai bên. Bạn có thể gửi bằng chứng chat và giao dịch để đội ngũ hỗ trợ xem xét.",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-100 dark:bg-emerald-500/15",
    borderColor: "border-emerald-500/25",
  },
];

const safetyTips = [
  "Gặp tại nơi công cộng, ban ngày.",
  "Kiểm tra máy kỹ trước khi thanh toán.",
  "Không chia sẻ mã OTP hay mật khẩu.",
  "Báo cáo ngay nếu nghi ngờ lừa đảo.",
];

type ActiveTab = "guide" | "policy";

function GuideTab() {
  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="rounded-2xl border border-emerald-500/25 bg-linear-to-br from-emerald-500/10 via-white to-white dark:from-emerald-500/15 dark:via-zinc-900 dark:to-zinc-950 p-6">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 dark:bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
          <Handshake className="size-3.5" />
          Hướng dẫn
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Mua & bán an toàn trên Techcycle</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Quy trình gợi ý giúp bạn giảm rủi ro, giao dịch nhanh và giữ uy tín trong cộng đồng.
        </p>
      </div>

      {/* Buyer & Seller Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/80">
          <CardContent className="p-4">
            <div className="mb-3 flex items-center gap-2 text-emerald-600 dark:text-emerald-300">
              <PackageSearch className="size-5" />
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Người mua</h2>
            </div>
            <ul className="space-y-4">
              {buySteps.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15 text-sm font-bold text-emerald-600 dark:text-emerald-300">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">{step.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-500">{step.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/80">
          <CardContent className="p-4">
            <div className="mb-3 flex items-center gap-2 text-amber-600 dark:text-amber-300">
              <BadgeCheck className="size-5" />
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Người bán</h2>
            </div>
            <ul className="space-y-4">
              {sellSteps.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 dark:bg-amber-500/15 text-sm font-bold text-amber-600 dark:text-amber-300">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">{step.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-500">{step.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function PolicyTab() {
  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="rounded-2xl border border-blue-500/25 bg-linear-to-br from-blue-500/10 via-white to-white dark:from-blue-500/15 dark:via-zinc-900 dark:to-zinc-950 p-6">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 dark:bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-300">
          <Shield className="size-3.5" />
          Chính sách
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Chính sách & an toàn giao dịch</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Nguyên tắc vận hành và các lưu ý giúp cộng đồng Techcycle giao dịch minh bạch, có trách nhiệm.
        </p>
      </div>

      {/* Rules Cards */}
      <div className="space-y-3">
        {rules.map((rule) => (
          <Card key={rule.title} className={`border ${rule.borderColor} bg-white transition hover:shadow-md dark:bg-zinc-900/80 dark:hover:border-zinc-700`}>
            <CardContent className="flex gap-4 p-4">
              <div className={`grid size-12 shrink-0 place-items-center rounded-xl ${rule.bgColor} ${rule.iconColor}`}>
                <rule.icon className="size-6" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">{rule.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-500">{rule.text}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Safety Checklist */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/80">
        <CardContent className="p-5">
          <h2 className="mb-3 text-base font-semibold text-zinc-900 dark:text-zinc-100">Checklist an toàn</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {safetyTips.map((tip) => (
              <li
                key={tip}
                className="flex items-start gap-2 rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50 px-3 py-2 text-sm text-zinc-700 dark:text-zinc-300"
              >
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                {tip}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

export function HelpGuidePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ActiveTab>("guide");

  return (
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar />
      <section className="min-w-0 flex-1 space-y-6">
        <Button
          variant="ghost"
          className="-ml-2 rounded-full text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-1 size-4" />
          Quay lại
        </Button>

        {/* Tab navigation */}
        <div className="flex gap-1 rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("guide")}
            className={[
              "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
              activeTab === "guide"
                ? "bg-zinc-900 text-white dark:bg-zinc-800 dark:text-zinc-100"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
            ].join(" ")}
          >
            <Handshake className="size-4" />
            Hướng dẫn mua / bán
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("policy")}
            className={[
              "flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
              activeTab === "policy"
                ? "bg-zinc-900 text-white dark:bg-zinc-800 dark:text-zinc-100"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
            ].join(" ")}
          >
            <Shield className="size-4" />
            Chính sách & An toàn
          </button>
        </div>

        {/* Tab content */}
        {activeTab === "guide" ? <GuideTab /> : <PolicyTab />}
      </section>

      <RightSidebarHelp activeTab={activeTab} onNavigate={navigate} />
    </main>
  );
}
