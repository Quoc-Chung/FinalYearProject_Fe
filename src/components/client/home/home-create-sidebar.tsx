import { Info, Upload, Camera, Shield, Zap } from "lucide-react"

export function HomeCreateSidebar() {
  const tips = [
    {
    
      title: "Chụp ảnh rõ ràng",
      desc: "Dùng ảnh thật, chụp nhiều góc để người mua tin tưởng hơn",
      color: "text-blue-500 dark:text-blue-400",
    },
    {
    
      title: "Mô tả chi tiết",
      desc: "Nêu rõ tình trạng, cấu hình và phụ kiện đi kèm",
      color: "text-amber-500 dark:text-amber-400",
    },
    {
    
      title: "Giá hợp lý",
      desc: "Nghiên cứu giá thị trường để đặt giá cạnh tranh",
      color: "text-emerald-500 dark:text-emerald-400",
    },
  ]

  return (
    <aside className="hidden w-[350px] shrink-0 xl:block">
      <div className="sticky top-[76px] space-y-3">
        <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-3 flex items-center gap-2 text-emerald-500 dark:text-emerald-400">
          
            <p className="text-xs font-semibold tracking-[0.08em] uppercase">Đăng tin mới</p>
          </div>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Đăng bán ngay</p>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">Tiếp cận hàng nghìn người mua tiềm năng</p>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <div className="mb-3 flex items-center gap-2">
            
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Mẹo đăng tin hiệu quả</p>
          </div>
          <div className="space-y-3">
            {tips.map((tip, index) => (
              <div key={index} className="rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800/70">
                <div className="mb-1 flex items-center gap-2">
                 
                  <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">{tip.title}</p>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">{tip.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-200 bg-white/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/80">
          <p className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">Quy định</p>
          <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 size-1 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-600" />
              Không đăng sản phẩm vi phạm pháp luật
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 size-1 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-600" />
              Thông tin phải chính xác, trung thực
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 size-1 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-600" />
              Cập nhật trạng thái khi đã bán
            </li>
          </ul>
        </section>
      </div>
    </aside>
  )
}
