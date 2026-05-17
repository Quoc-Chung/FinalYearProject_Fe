import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate, useLocation } from "react-router-dom";
import { SidebarIcon } from "@/components/admin/common/side-bar-icon";
import {
  home,
  trend,
  trending,
  search as searchImg,
  laptop,
  camera,
  smartwatch,
  monitor,
  game,
  chip,
  bookmark,
  speechBubble,
  chat,
  cyberSecurity,
  feedback,
  application,
  videoLesson,
} from "@/assets/left-sidebar";

type SidebarItem = {
  label: string;
  path: string;
  iconSrc: string;
  badge?: string;
};

function SidebarLink({
  iconSrc,
  label,
  active,
  badge,
  onClick,
}: {
  iconSrc: string;
  label: string;
  active: boolean;
  badge?: string;
  onClick?: () => void;
}) {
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
      <SidebarIcon src={iconSrc} alt={label} />
      <span className="flex-1 truncate">{label}</span>
      {badge && (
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
      )}
    </button>
  );
}

function SectionTitle({ title }: { title: string }) {
  return (
    <p className="mb-2 px-2 text-[11px] font-semibold tracking-[0.08em] text-zinc-500 uppercase">
      {title}
    </p>
  );
}

type LeftSidebarProps = {
  onNavigateHome?: () => void;
  onDiscoverSelect?: (label: string) => void;
};

export function LeftSidebar({
  onNavigateHome,
  onDiscoverSelect,
}: LeftSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const discoverItems: SidebarItem[] = [
    { label: "Trang chủ", path: "/", iconSrc: home },
    { label: "Bài đăng hot", path: "/hot", iconSrc: trend },
    { label: "Mới nhất", path: "/newest", iconSrc: trending },
    { label: "Tìm kiếm", path: "/filter", iconSrc: searchImg },
  ];

  const categoryItems: SidebarItem[] = [
    { label: "Điện thoại", path: "/category/dien-thoai", iconSrc: chat },
    { label: "Laptop / PC", path: "/category/laptop-pc", iconSrc: laptop },
    { label: "Máy ảnh", path: "/category/may-anh", iconSrc: camera },
    { label: "Âm thanh", path: "/category/am-thanh", iconSrc: speechBubble },
    {
      label: "Đồng hồ thông minh",
      path: "/category/dong-ho-thong-minh",
      iconSrc: smartwatch,
    },
    { label: "Màn hình / TV", path: "/category/man-hinh-tv", iconSrc: monitor },
    {
      label: "Gaming / Console",
      path: "/category/gaming-console",
      iconSrc: game,
    },
    { label: "Linh kiện", path: "/category/linh-kien", iconSrc: chip },
  ];

  const mineItems: SidebarItem[] = [
    {
      label: "Bài đăng của tôi",
      path: "/my-posts",
      iconSrc: application,
      badge: "3",
    },
    { label: "Bài đã lưu", path: "/saved-posts", iconSrc: bookmark },
    { label: "Tin nhắn", path: "/messages", iconSrc: speechBubble },
  ];

  const helpItems: SidebarItem[] = [
    {
      label: "Hướng dẫn mua / bán",
      path: "/help/huong-dan-mua-ban",
      iconSrc: videoLesson,
    },
    {
      label: "Chính sách & An toàn",
      path: "/help/chinh-sach-an-toan",
      iconSrc: cyberSecurity,
    },
    {
      label: "Phản hồi & Báo lỗi",
      path: "/help/phan-hoi-bao-loi",
      iconSrc: feedback,
    },
  ];

  const isActive = (item: SidebarItem) => {
    if (item.path === "/") return currentPath === "/";
    return currentPath.startsWith(item.path);
  };

  const handleItemClick = (item: SidebarItem) => {
    if (item.label === "Trang chủ") {
      onDiscoverSelect?.(item.label);
      onNavigateHome?.();
    }
    navigate(item.path);
  };

  return (
    <aside className="no-scrollbar sticky top-4 max-h-[calc(100vh-2rem)] w-[248px] shrink-0 overflow-y-auto rounded-2xl bg-black px-3 pt-0 pb-3">
      <div className="mb-4 flex items-center gap-3 rounded-xl bg-zinc-900 p-3">
        <Avatar className="size-9">
          <AvatarImage src="https://i.pravatar.cc/80?img=68" alt="TechCũ" />
          <AvatarFallback>TC</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-zinc-100">TechCycle</p>
          <p className="truncate text-[11px] text-amber-300">
            +4.8 • 142 điểm uy tín
          </p>
        </div>
      </div>

      <SectionTitle title="Khám phá" />
      <div className="space-y-1 pb-3">
        {discoverItems.map((item) => (
          <SidebarLink
            key={item.label}
            iconSrc={item.iconSrc}
            label={item.label}
            active={isActive(item)}
            badge={item.badge}
            onClick={() => handleItemClick(item)}
          />
        ))}
      </div>

      <div className="my-3 h-px bg-zinc-800" />
      <SectionTitle title="Danh mục" />
      <div className="space-y-1 pb-3">
        {categoryItems.map((item) => (
          <SidebarLink
            key={item.label}
            iconSrc={item.iconSrc}
            label={item.label}
            active={isActive(item)}
            badge={item.badge}
            onClick={() => handleItemClick(item)}
          />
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
          <SidebarLink
            key={item.label}
            iconSrc={item.iconSrc}
            label={item.label}
            active={isActive(item)}
            badge={item.badge}
            onClick={() => handleItemClick(item)}
          />
        ))}
      </div>

      <div className="my-3 h-px bg-zinc-800" />
      <SectionTitle title="Hỗ trợ" />
      <div className="space-y-1">
        {helpItems.map((item) => (
          <SidebarLink
            key={item.label}
            iconSrc={item.iconSrc}
            label={item.label}
            active={isActive(item)}
            badge={item.badge}
            onClick={() => handleItemClick(item)}
          />
        ))}
      </div>
    </aside>
  );
}
