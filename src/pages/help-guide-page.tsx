import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  FileText,
  Handshake,
  PackageSearch,
  Scale,
  Shield,
  UserX,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LeftSidebar } from "@/components/layout/left-sidebar-client";
import { RightSidebarHelp } from "@/components/client/help/right-sidebar-help";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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
  
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center gap-2">
              <PackageSearch className="size-4 text-zinc-400" />
              <span className="text-xs font-medium uppercase tracking-widest text-zinc-400">
                Người mua
              </span>
            </div>
            <ul className="space-y-5">
              {buySteps.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-[11px] font-medium text-zinc-400 dark:border-zinc-700">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
                      {step.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center gap-2">
              <BadgeCheck className="size-4 text-zinc-400" />
              <span className="text-xs font-medium uppercase tracking-widest text-zinc-400">
                Người bán
              </span>
            </div>
            <ul className="space-y-5">
              {sellSteps.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-[11px] font-medium text-zinc-400 dark:border-zinc-700">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
                      {step.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {step.body}
                    </p>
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

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <CardContent className="p-5">
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {rules.map((rule) => (
              <li key={rule.title} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <rule.icon className="mt-0.5 size-4 shrink-0 text-zinc-400" />
                <div>
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
                    {rule.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {rule.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <CardContent className="p-5">
          <p className="mb-3 text-xs font-medium uppercase tracking-widest text-zinc-400">
            Checklist an toàn
          </p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {safetyTips.map((tip) => (
              <li
                key={tip}
                className="flex items-start gap-2 text-sm text-zinc-600 dark:text-zinc-400"
              >
                <span className="mt-2 size-1 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-500" />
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
      <section className="min-w-0 flex-1 space-y-6">
        <Button
          variant="ghost"
          className="-ml-2 rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-1 size-4" />
          Quay lại
        </Button>

        {/* Tab navigation */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setActiveTab("guide")}
            className={[
              "flex items-center gap-2 border-b-2 px-1 pb-3 pr-5 text-sm transition-colors",
              activeTab === "guide"
                ? "border-zinc-900 font-medium text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300",
            ].join(" ")}
          >
            <Handshake className="size-4" />
            Hướng dẫn mua / bán
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("policy")}
            className={[
              "flex items-center gap-2 border-b-2 px-1 pb-3 pr-5 text-sm transition-colors",
              activeTab === "policy"
                ? "border-zinc-900 font-medium text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300",
            ].join(" ")}
          >
            <Shield className="size-4" />
            Chính sách & an toàn
          </button>
        </div>

        {activeTab === "guide" ? <GuideTab /> : <PolicyTab />}
      </section>

      <RightSidebarHelp activeTab={activeTab} onNavigate={navigate} />
    </main>
  );
}