import { Card, CardContent } from "@/components/ui/card"

interface HelpNavigationCardsProps {
  onNavigate: (path: string) => void
}

export function HelpNavigationCards({ onNavigate }: HelpNavigationCardsProps) {
  return (
    <Card className="border-zinc-800 bg-zinc-950/60">
      <CardContent className="space-y-3 p-5">
        <h3 className="text-base font-semibold text-zinc-100">Hướng dẫn liên quan</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-left transition hover:border-zinc-700 hover:bg-zinc-900"
            onClick={() => onNavigate("/help/huong-dan-mua-ban")}
          >
            <p className="text-sm font-semibold text-zinc-100">Hướng dẫn mua / bán</p>
            <p className="mt-1 text-xs text-zinc-500">Quy trình giao dịch an toàn, minh bạch.</p>
          </button>
          <button
            type="button"
            className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 text-left transition hover:border-zinc-700 hover:bg-zinc-900"
            onClick={() => onNavigate("/help/chinh-sach-an-toan")}
          >
            <p className="text-sm font-semibold text-zinc-100">Chính sách & an toàn</p>
            <p className="mt-1 text-xs text-zinc-500">Quy định xử lý tranh chấp và hành vi vi phạm.</p>
          </button>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3">
            <p className="text-sm font-semibold text-zinc-100">Lưu ý khi gửi khiếu nại</p>
            <ul className="mt-2 space-y-1 text-xs text-zinc-500">
              <li className="flex items-start gap-2">
                <span className="mt-1 size-2.5 rounded-full bg-zinc-500" />
                Đính kèm đầy đủ mã đơn, ảnh, thời gian xảy ra sự cố.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 size-2.5 rounded-full bg-zinc-500" />
                Không chia sẻ mật khẩu, OTP hay thông tin thanh toán nhạy cảm.
              </li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
