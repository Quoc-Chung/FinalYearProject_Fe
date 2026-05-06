import { Info, Upload, Camera, Shield, Zap } from "lucide-react"

export function HomeCreateSidebar() {
  const tips = [
    {
      icon: Camera,
      title: "Chụp ảnh rõ ràng",
      desc: "Dùng ảnh thật, chụp nhiều góc để người mua tin tưởng hơn",
      color: "text-blue-400",
    },
    {
      icon: Zap,
      title: "Mô tả chi tiết",
      desc: "Nêu rõ tình trạng, cấu hình và phụ kiện đi kèm",
      color: "text-amber-400",
    },
    {
      icon: Shield,
      title: "Giá hợp lý",
      desc: "Nghiên cứu giá thị trường để đặt giá cạnh tranh",
      color: "text-emerald-400",
    },
  ]

  return (
    <aside className="hidden w-[320px] shrink-0 xl:block">
      <div className="sticky top-[76px] space-y-3">
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="mb-3 flex items-center gap-2 text-emerald-400">
            <Upload className="size-4" />
            <p className="text-xs font-semibold tracking-[0.08em] uppercase">Đăng tin mới</p>
          </div>
          <p className="text-2xl font-bold text-zinc-100">Đăng bán ngay</p>
          <p className="mt-1 text-xs text-zinc-400">Tiếp cận hàng nghìn người mua tiềm năng</p>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Info className="size-4 text-cyan-400" />
            <p className="text-sm font-semibold text-zinc-100">Mẹo đăng tin hiệu quả</p>
          </div>
          <div className="space-y-3">
            {tips.map((tip, index) => (
              <div key={index} className="rounded-lg bg-zinc-800/70 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <tip.icon className={`size-3.5 ${tip.color}`} />
                  <p className="text-xs font-medium text-zinc-100">{tip.title}</p>
                </div>
                <p className="text-xs text-zinc-400">{tip.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4">
          <p className="mb-2 text-sm font-semibold text-zinc-100">Quy định</p>
          <ul className="space-y-1.5 text-xs text-zinc-400">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 size-1 shrink-0 rounded-full bg-zinc-600" />
              Không đăng sản phẩm vi phạm pháp luật
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 size-1 shrink-0 rounded-full bg-zinc-600" />
              Thông tin phải chính xác, trung thực
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 size-1 shrink-0 rounded-full bg-zinc-600" />
              Cập nhật trạng thái khi đã bán
            </li>
          </ul>
        </section>
      </div>
    </aside>
  )
}
