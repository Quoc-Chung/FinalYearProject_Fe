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

function AdminChat() {
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: "admin",
      content: "Xin chào, mình là admin hỗ trợ. Bạn cần hỗ trợ vấn đề gì?",
      time: "09:15",
    },
  ]);

  const handleSend = () => {
    const content = chatInput.trim();
    if (!content) return;
    const now = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    setChatMessages((prev) => [...prev, { id: Date.now(), sender: "me", content, time: now }]);
    setChatInput("");
    setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "admin",
          content: "Admin đã nhận tin nhắn của bạn. Vui lòng chờ trong giây lát, đội ngũ sẽ kiểm tra và phản hồi chi tiết.",
          time: replyTime,
        },
      ]);
    }, 700);
  };

  return (
    <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60">
      <CardContent className="flex flex-col p-4" style={{ height: 320 }}>
        <div className="mb-3 flex items-center gap-2">
          <div className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-500/20">
            <MessageCircle className="size-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Hỗ trợ trực tuyến</p>
            <p className="text-xs text-emerald-600 dark:text-emerald-400">Admin trực tuyến</p>
          </div>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={[
                "flex",
                msg.sender === "me" ? "justify-end" : "justify-start",
              ].join(" ")}
            >
              <div
                className={[
                  "max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed",
                  msg.sender === "me"
                    ? "rounded-br-md bg-emerald-600/30 text-zinc-900 dark:text-zinc-100"
                    : "rounded-bl-md bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300",
                ].join(" ")}
              >
                <p>{msg.content}</p>
                <p className="mt-0.5 text-[10px] text-zinc-500 dark:text-zinc-500">{msg.time}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Nhắn tin hỗ trợ..."
            className="flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
          />
          <Button
            size="sm"
            className="bg-emerald-600 text-white hover:bg-emerald-500"
            onClick={handleSend}
          >
            Gửi
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function RightSidebarHelp({ activeTab, onNavigate }: RightSidebarHelpProps) {
  return (
    <aside className="no-scrollbar sticky top-4 w-[300px] shrink-0 space-y-4">
      {/* Quick nav cards */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60">
        <CardContent className="space-y-2 p-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
            Truy cập nhanh
          </p>
          <button
            type="button"
            onClick={() => onNavigate("/help/huong-dan-mua-ban")}
            className="flex w-full items-center gap-3 rounded-lg bg-zinc-50 p-3 text-left transition hover:bg-zinc-100 dark:bg-zinc-800/60 dark:hover:bg-zinc-800"
          >
            <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-500/15">
              <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Hướng dẫn mua / bán</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-500">Quy trình giao dịch an toàn</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/help/chinh-sach-an-toan")}
            className="flex w-full items-center gap-3 rounded-lg bg-zinc-50 p-3 text-left transition hover:bg-zinc-100 dark:bg-zinc-800/60 dark:hover:bg-zinc-800"
          >
            <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-500/15">
              <Shield className="size-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Chính sách & An toàn</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-500">Quy định xử lý vi phạm</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/help/phan-hoi-bao-loi")}
            className="flex w-full items-center gap-3 rounded-lg bg-zinc-50 p-3 text-left transition hover:bg-zinc-100 dark:bg-zinc-800/60 dark:hover:bg-zinc-800"
          >
            <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-violet-500/15">
              <Bug className="size-4 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">Phản hồi & Báo lỗi</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-500">Gửi khiếu nại cho admin</p>
            </div>
          </button>
        </CardContent>
      </Card>

      {/* Chat admin */}
      <AdminChat />

      {/* Tips card — changes based on active tab */}
      <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60">
        <CardContent className="p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
            {activeTab === "guide" ? "Mẹo cho người mới" : "Lưu ý quan trọng"}
          </p>
          <ul className="space-y-2">
            {(activeTab === "guide"
              ? [
                  "Luôn kiểm tra sản phẩm trước khi thanh toán.",
                  "Giữ lịch sử chat làm bằng chứng giao dịch.",
                  "Ưu tiên gặp trực tiếp tại nơi công cộng.",
                ]
              : [
                  "Không chuyển tiền trước khi nhận hàng.",
                  "Báo cáo ngay nếu phát hiện hành vi lạ.",
                  "Bảo mật OTP và mật khẩu tuyệt đối.",
                ]
            ).map((tip) => (
              <li key={tip} className="flex items-start gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-600" />
                {tip}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Report button */}
      <Button
        className="w-full bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
        onClick={() => onNavigate("/help/phan-hoi-bao-loi")}
      >
        <Bug className="mr-2 size-4" />
        Báo lỗi / Góp ý
      </Button>
    </aside>
  );
}
