import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { SidebarItem } from "@/components/client/home/types"
import { useNavigate } from "react-router-dom"

function SectionTitle({ title }: { title: string }) {
  return (
    <p className="mb-2 px-2 text-[11px] font-semibold tracking-[0.08em] text-zinc-500 uppercase">
      {title}
    </p>
  )
}

function SidebarLink({
  icon: Icon,
  label,
  active,
  badge,
  onClick,
}: SidebarItem & { onClick?: () => void }) {
  return (
    <button
      className={[
        "group flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium transition-colors",
        active
          ? "bg-zinc-800 text-zinc-100"
          : "text-zinc-300 hover:bg-zinc-800/80 hover:text-zinc-100",
      ].join(" ")}
      type="button"
      onClick={onClick}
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
  onNavigateHome?: () => void
  onDiscoverSelect?: (label: string) => void
}

export function LeftSidebar({
  discoverItems,
  categoryItems,
  mineItems,
  helpItems,
  onNavigateHome,
  onDiscoverSelect,
}: LeftSidebarProps) {
  const navigate = useNavigate()
  const categorySlugByLabel: Record<string, string> = {
    "Điện thoại": "dien-thoai",
    "Laptop / PC": "laptop-pc",
    "Máy ảnh": "may-anh",
    "Âm thanh": "am-thanh",
    "Đồng hồ thông minh": "dong-ho-thong-minh",
    "Màn hình / TV": "man-hinh-tv",
    "Gaming / Console": "gaming-console",
    "Linh kiện": "linh-kien",
  }

  const getItemClickHandler = (item: SidebarItem) => {
    if (item.label === "Trang chủ") {
      return () => {
        onDiscoverSelect?.(item.label)
        onNavigateHome?.()
        navigate("/")
      }
    }
    if (item.label === "Bài đăng hot") {
      return () => {
        onDiscoverSelect?.(item.label)
        navigate("/hot")
      }
    }
    if (item.label === "Mới nhất") {
      return () => {
        onDiscoverSelect?.(item.label)
        navigate("/newest")
      }
    }
    if (item.label === "Tìm kiếm") {
      return () => {
        onDiscoverSelect?.(item.label)
        navigate("/filter")
      }
    }
    if (categorySlugByLabel[item.label]) {
      return () => navigate(`/category/${categorySlugByLabel[item.label]}`)
    }
    if (item.label === "Bài đăng của tôi") {
      return () => navigate("/my-posts")
    }
    if (item.label === "Đăng bài mới") {
      return () => navigate("/my-posts#tao-bai-dang")
    }
    if (item.label === "Bài đã lưu") {
      return () => navigate("/saved-posts")
    }
    if (item.label === "Tin nhắn") {
      return () => navigate("/messages")
    }
    if (item.label === "Hướng dẫn mua / bán") {
      return () => navigate("/help/huong-dan-mua-ban")
    }
    if (item.label === "Chính sách & An toàn") {
      return () => navigate("/help/chinh-sach-an-toan")
    }
    if (item.label === "Phản hồi & Báo lỗi") {
      return () => navigate("/help/phan-hoi-bao-loi")
    }
    return undefined
  }

  return (
    <aside className="no-scrollbar sticky top-4 max-h-[calc(100vh-2rem)] w-[248px] shrink-0 overflow-y-auto rounded-2xl bg-black px-3 pt-0 pb-3">
      <div className="mb-4 flex items-center gap-3 rounded-xl bg-zinc-900 p-3">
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
          <SidebarLink key={item.label} {...item} onClick={getItemClickHandler(item)} />
        ))}
      </div>

      <div className="my-3 h-px bg-zinc-800" />
      <SectionTitle title="Danh mục" />
      <div className="space-y-1 pb-3">
        {categoryItems.map((item) => (
          <SidebarLink key={item.label} {...item} onClick={getItemClickHandler(item)} />
        ))}
      </div>
      <button
        type="button"
        onClick={() => navigate("/filter")}
        className="mt-2 flex w-full items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm font-semibold text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800"
      >
        Xem thêm
      </button>

      <div className="my-3 h-px bg-zinc-800" />
      <SectionTitle title="Của tôi" />
      <div className="space-y-1 pb-3">
        {mineItems.map((item) => (
          <SidebarLink key={item.label} {...item} onClick={getItemClickHandler(item)} />
        ))}
      </div>

      <div className="my-3 h-px bg-zinc-800" />
      <SectionTitle title="Hỗ trợ" />
      <div className="space-y-1">
        {helpItems.map((item) => (
          <SidebarLink key={item.label} {...item} onClick={getItemClickHandler(item)} />
        ))}
      </div>
    </aside>
  )
}
