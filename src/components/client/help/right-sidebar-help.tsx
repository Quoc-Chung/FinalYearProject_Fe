import { Bug, MessageCircle, ShieldCheck, Shield } from "lucide-react";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type ChatMessage = {
  id: number;
  sender: "me" | "admin";
  content: string;
  time: string;
};

type RightSidebarHelpProps = {
  activeTab: "guide" | "policy";
  onNavigate: (path: string) => void;
};
 
const navItems = [
  {
    href: "/help/huong-dan-mua-ban",
    icon: ShieldCheck,
    label: "Hướng dẫn mua / bán",
    desc: "Quy trình giao dịch an toàn",
  },
  {
    href: "/help/chinh-sach-an-toan",
    icon: Shield,
    label: "Chính sách & an toàn",
    desc: "Quy định xử lý vi phạm",
  },
  {
    href: "/help/phan-hoi-bao-loi",
    icon: Bug,
    label: "Phản hồi & báo lỗi",
    desc: "Gửi khiếu nại cho admin",
  },
];
 
const tips = {
  guide: [
    "Luôn kiểm tra sản phẩm trước khi thanh toán.",
    "Giữ lịch sử chat làm bằng chứng giao dịch.",
    "Ưu tiên gặp trực tiếp tại nơi công cộng.",
  ],
  policy: [
    "Không chuyển tiền trước khi nhận hàng.",
    "Báo cáo ngay nếu phát hiện hành vi lạ.",
    "Bảo mật OTP và mật khẩu tuyệt đối.",
  ],
};
 
export function RightSidebarHelp({ activeTab, onNavigate }: RightSidebarHelpProps) {
  return (
    <aside className="no-scrollbar sticky top-4 w-[280px] shrink-0 space-y-3">
      {/* Quick nav */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <CardContent className="p-4">
          <p className="mb-3 text-xs font-medium uppercase tracking-widest text-zinc-400">
            Truy cập nhanh
          </p>
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {navItems.map(({ href, icon: Icon, label, desc }) => (
              <li key={href}>
                <button
                  type="button"
                  onClick={() => onNavigate(href)}
                  className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:opacity-70 first:pt-0 last:pb-0"
                >
                  <Icon className="size-4 shrink-0 text-zinc-400" />
                  <div>
                    <p className="text-sm font-medium text-zinc-800 dark:text-zinc-100">{label}</p>
                    <p className="text-xs text-zinc-500">{desc}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
 
      {/* Tips */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <CardContent className="p-4">
          <p className="mb-3 text-xs font-medium uppercase tracking-widest text-zinc-400">
            {activeTab === "guide" ? "Mẹo cho người mới" : "Lưu ý quan trọng"}
          </p>
          <ul className="space-y-2">
            {tips[activeTab].map((tip) => (
              <li key={tip} className="flex items-start gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                {tip}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
 
    </aside>
  );
}