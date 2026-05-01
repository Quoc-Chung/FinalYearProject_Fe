import { Building2, ChevronDown, MapPin, ShieldCheck, Tags, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const categoryItems = [
  ["Điện thoại", "128"],
  ["iPhone", "45"],
  ["Samsung", "38"],
  ["Xiaomi", "20"],
  ["Laptop", "86"],
  ["Máy tính bảng", "32"],
  ["Phụ kiện", "54"],
] as const

const brandItems = [
  ["Apple", "45"],
  ["Samsung", "38"],
  ["Xiaomi", "20"],
  ["Oppo", "18"],
  ["Realme", "12"],
] as const

export function HomeFilterSidebar() {
  return (
    <aside className="hidden w-[320px] shrink-0 xl:block">
      <div className="sticky top-[76px] flex max-h-[calc(100vh-88px)] flex-col rounded-2xl border border-zinc-800 bg-zinc-900/90 p-3">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-800 pb-3">
          <h3 className="text-sm font-semibold text-zinc-100">Bộ lọc</h3>
          <Button
            variant="outline"
            size="sm"
            className="h-8 rounded-lg border-zinc-700 bg-zinc-950 text-xs text-zinc-300 hover:bg-zinc-800"
          >
            Xóa tất cả
          </Button>
        </div>

        <div className="no-scrollbar space-y-3 overflow-y-auto pr-1 text-sm">
          <Card size="sm" className="border-zinc-800 bg-zinc-950/70 py-0">
            <CardContent className="p-3">
              <button
                type="button"
                className="mb-3 flex w-full items-center justify-between text-left text-zinc-100"
              >
                <span className="inline-flex items-center gap-2 font-semibold">
                  <Tags className="size-4 text-zinc-400" />
                  Danh mục
                </span>
                <ChevronDown className="size-4 text-zinc-500" />
              </button>
              <div className="space-y-1.5 text-xs">
                {categoryItems.map(([label, count], index) => (
                  <button
                    key={label}
                    type="button"
                    className={[
                      "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left transition",
                      index === 0
                        ? "bg-zinc-800 text-zinc-100"
                        : "text-zinc-300 hover:bg-zinc-900 hover:text-zinc-100",
                    ].join(" ")}
                  >
                    <span className={index > 0 && index < 4 ? "pl-2 text-zinc-400" : ""}>{label}</span>
                    <span className="rounded-md bg-zinc-900 px-1.5 py-0.5 text-[11px] text-zinc-500">{count}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card size="sm" className="border-zinc-800 bg-zinc-950/70 py-0">
            <CardContent className="p-3">
              <button
                type="button"
                className="mb-3 flex w-full items-center justify-between text-left text-zinc-100"
              >
                <span className="inline-flex items-center gap-2 font-semibold">
                  <Building2 className="size-4 text-zinc-400" />
                  Hãng (Brand)
                </span>
                <ChevronDown className="size-4 text-zinc-500" />
              </button>
              <div className="space-y-1.5 text-xs">
                {brandItems.map(([label, count], index) => (
                  <label
                    key={label}
                    className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-zinc-300 transition hover:bg-zinc-900 hover:text-zinc-100"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <input type="checkbox" className="size-3.5 accent-orange-500" defaultChecked={index === 0} />
                      {label}
                    </span>
                    <span className="rounded-md bg-zinc-900 px-1.5 py-0.5 text-[11px] text-zinc-500">{count}</span>
                  </label>
                ))}
                <button
                  type="button"
                  className="mt-2 w-full rounded-md border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-zinc-800"
                >
                  Xem thêm
                </button>
              </div>
            </CardContent>
          </Card>

          <Card size="sm" className="border-zinc-800 bg-zinc-950/70 py-0">
            <CardContent className="p-3">
              <button type="button" className="mb-2 flex w-full items-center justify-between text-left text-zinc-200">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <Wallet className="size-4 text-zinc-400" />
                  Khoảng giá
                </span>
                <ChevronDown className="size-4 text-zinc-500" />
              </button>
              <p className="mb-2 text-xs text-zinc-500">1.000.000đ - 20.000.000đ</p>
              <div className="mb-2 h-1.5 rounded-full bg-zinc-800" />
              <div className="grid grid-cols-2 gap-2">
                <input
                  defaultValue="1.000.000"
                  className="h-8 rounded-md border border-zinc-700 bg-zinc-950 px-2 text-xs text-zinc-200 outline-none"
                />
                <input
                  defaultValue="20.000.000"
                  className="h-8 rounded-md border border-zinc-700 bg-zinc-950 px-2 text-xs text-zinc-200 outline-none"
                />
              </div>
            </CardContent>
          </Card>

          <Card size="sm" className="border-zinc-800 bg-zinc-950/70 py-0">
            <CardContent className="p-3">
              <button type="button" className="mb-2 flex w-full items-center justify-between text-left text-zinc-200">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <ShieldCheck className="size-4 text-zinc-400" />
                  Tình trạng
                </span>
                <ChevronDown className="size-4 text-zinc-500" />
              </button>
              <div className="space-y-2 text-xs text-zinc-300">
                {[
                  ["Mới", "52"],
                  ["Like new", "38"],
                  ["Đã sử dụng (tốt)", "38"],
                  ["Đã sử dụng (trung bình)", "18"],
                ].map(([label, count]) => (
                  <label
                    key={label}
                    className="flex items-center justify-between rounded-md px-2 py-1.5 transition hover:bg-zinc-900"
                  >
                    <span className="inline-flex items-center gap-2">
                      <input type="checkbox" className="size-3.5 accent-zinc-300" />
                      {label}
                    </span>
                    <span className="rounded-md bg-zinc-900 px-1.5 py-0.5 text-[11px] text-zinc-500">{count}</span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card size="sm" className="border-zinc-800 bg-zinc-950/70 py-0">
            <CardContent className="p-3">
              <button type="button" className="mb-2 flex w-full items-center justify-between text-left text-zinc-200">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <MapPin className="size-4 text-zinc-400" />
                  Khu vực
                </span>
                <ChevronDown className="size-4 text-zinc-500" />
              </button>
              <div className="space-y-2">
                <input
                  defaultValue="Hà Nội"
                  className="h-9 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 text-xs text-zinc-200 outline-none"
                />
                <input
                  placeholder="Chọn quận / huyện"
                  className="h-9 w-full rounded-md border border-zinc-700 bg-zinc-950 px-2.5 text-xs text-zinc-200 placeholder:text-zinc-500 outline-none"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <Button className="mt-4 h-10 w-full shrink-0 rounded-lg bg-zinc-100 text-zinc-900 hover:bg-zinc-300">
          Áp dụng bộ lọc
        </Button>
      </div>
    </aside>
  )
}
