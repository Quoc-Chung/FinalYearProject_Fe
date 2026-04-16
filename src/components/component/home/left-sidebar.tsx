import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { SidebarItem } from "@/components/component/home/types"

function SectionTitle({ title }: { title: string }) {
  return (
    <p className="mb-2 px-2 text-[11px] font-semibold tracking-[0.08em] text-zinc-500 uppercase">
      {title}
    </p>
  )
}

function SidebarLink({ icon: Icon, label, active, badge }: SidebarItem) {
  return (
    <button
      className={[
        "group flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium transition-colors",
        active
          ? "bg-zinc-800 text-zinc-100"
          : "text-zinc-300 hover:bg-zinc-800/80 hover:text-zinc-100",
      ].join(" ")}
      type="button"
    >
      <Icon className="size-5 text-zinc-400 group-hover:text-zinc-200" />
      <span className="flex-1 truncate">{label}</span>
      {badge ? (
        <span
          className={[
            "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
            badge === "Mới"
              ? "bg-emerald-500/20 text-emerald-300"
              : "bg-rose-500/20 text-rose-300",
          ].join(" ")}
        >
          {badge}
        </span>
      ) : null}
    </button>
  )
}

type LeftSidebarProps = {
  discoverItems: SidebarItem[]
  categoryItems: SidebarItem[]
  mineItems: SidebarItem[]
  helpItems: SidebarItem[]
}

export function LeftSidebar({
  discoverItems,
  categoryItems,
  mineItems,
  helpItems,
}: LeftSidebarProps) {
  return (
    <aside className="sticky top-[76px] h-[calc(100vh-88px)] w-[248px] shrink-0 overflow-auto rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3">
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-3">
        <Avatar className="size-9">
          <AvatarImage src="https://i.pravatar.cc/80?img=68" alt="TechCũ" />
          <AvatarFallback>TC</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-zinc-100">TechCũ</p>
          <p className="truncate text-[11px] text-amber-300">+4.8 • 142 điểm uy tín</p>
        </div>
      </div>

      <SectionTitle title="Khám phá" />
      <div className="space-y-1 pb-3">
        {discoverItems.map((item) => (
          <SidebarLink key={item.label} {...item} />
        ))}
      </div>

      <div className="my-3 border-t border-zinc-800" />
      <SectionTitle title="Danh mục" />
      <div className="space-y-1 pb-3">
        {categoryItems.map((item) => (
          <SidebarLink key={item.label} {...item} />
        ))}
      </div>
      <button
        type="button"
        className="mt-2 flex w-full items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900/70 px-3 py-2 text-sm font-semibold text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800"
      >
        Xem thêm
      </button>

      <div className="my-3 border-t border-zinc-800" />
      <SectionTitle title="Của tôi" />
      <div className="space-y-1 pb-3">
        {mineItems.map((item) => (
          <SidebarLink key={item.label} {...item} />
        ))}
      </div>

      <div className="my-3 border-t border-zinc-800" />
      <SectionTitle title="Hỗ trợ" />
      <div className="space-y-1">
        {helpItems.map((item) => (
          <SidebarLink key={item.label} {...item} />
        ))}
      </div>
    </aside>
  )
}
