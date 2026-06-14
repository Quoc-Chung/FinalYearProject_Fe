import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { SidebarIcon } from "@/components/admin/common/side-bar-icon";
import {
  home,
  trend,
  trending,
  laptop,
  camera,
  smartwatch,
  monitor,
  game,
  chip,
  speechBubble,
  chat,
  application,
  videoLesson,
  follow,
  transaction,
} from "@/assets/left-sidebar";
import { useAppDispatch, useAppSelector } from "@/store/index";
import { fetchCategories } from "@/store/slices/categorySlice";
import { toast } from "sonner";
import { saveAuthRedirect } from "@/utils/auth/auth-redirect";

type SidebarItem = {
  label: string;
  path: string;
  iconSrc: string;
  badge?: string;
  id?: number;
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
          ? "bg-zinc-800 text-zinc-100 dark:bg-zinc-800 dark:text-zinc-100"
          : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100",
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
  onCategorySelect?: (categoryId: number) => void;
  selectedCategoryId?: number | null;
  discoverItems?: SidebarItem[];
  mineItems?: SidebarItem[];
  helpItems?: SidebarItem[];
  height?: string;
};

const iconMap: Record<string, string> = {
  "Điện thoại": chat,
  "Laptop / PC": laptop,
  "Laptop": laptop,
  "PC": laptop,
  "Máy ảnh": camera,
  "Âm thanh": speechBubble,
  "Đồng hồ thông minh": smartwatch,
  "Đồng hồ": smartwatch,
  "Màn hình / TV": monitor,
  "Màn hình": monitor,
  "TV": monitor,
  "Gaming / Console": game,
  "Gaming": game,
  "Console": game,
  "Linh kiện": chip,
  "Tablet": laptop,
  "Máy tính bảng": laptop,
};

export function LeftSidebar({
  onNavigateHome,
  onDiscoverSelect,
  onCategorySelect,
  selectedCategoryId: selectedCategoryIdProp,
  discoverItems: discoverItemsProp,
  mineItems: mineItemsProp,
  helpItems: helpItemsProp,
  height
}: LeftSidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const dispatch = useAppDispatch();
  const categories = useAppSelector((state) => state.category.categories);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  // Extract categoryId from URL path like /category/123
  const selectedCategoryId = (() => {
    if (selectedCategoryIdProp !== undefined) return selectedCategoryIdProp;
    const match = currentPath.match(/^\/category\/(\d+)$/);
    return match ? Number(match[1]) : null;
  })();

  useEffect(() => {
    if (categories.length === 0) {
      dispatch(fetchCategories());
    }
  }, [dispatch, categories.length]);

  const defaultDiscoverItems: SidebarItem[] = [
    { label: "Trang chủ", path: "/", iconSrc: home },
    { label: "Bài đăng hot", path: "/hot", iconSrc: trend },
    { label: "Mới nhất", path: "/newest", iconSrc: trending },
  ];

  // Bài theo dõi is only shown when authenticated
  const discoverItemsWithFollow = isAuthenticated 
    ? [...defaultDiscoverItems, { label: "Bài theo dõi", path: "/post-following", iconSrc: follow }]
    : defaultDiscoverItems;

  const defaultMineItems: SidebarItem[] = [
    {
      label: "Bài đăng của tôi",
      path: "/my-posts",
      iconSrc: application,
      badge: "3",
    },
    {
      label: "Giao dịch của tôi",
      path: "/transactions",
      iconSrc: transaction,
    },
    { label: "Tin nhắn", path: "/messages", iconSrc: speechBubble },
    { label: "Admin hỗ trợ", path: "/admin-support", iconSrc: application },
  ];

  const defaultHelpItems: SidebarItem[] = [
    {
      label: "Hỗ trợ & Hướng dẫn",
      path: "/help",
      iconSrc: videoLesson,
    },
  ];

  const discoverItems = discoverItemsProp || discoverItemsWithFollow;
  const mineItems = mineItemsProp || defaultMineItems;
  const helpItems = helpItemsProp || defaultHelpItems;

  const getIcon = (categoryName: string) => {
    return iconMap[categoryName] || chat;
  };

  const isActive = (item: SidebarItem) => {
    if (item.path === "/") return currentPath === "/";
    return currentPath.startsWith(item.path);
  };

  const handleItemClick = (item: SidebarItem) => {
    // Private items that require authentication
    const privateItems = ["/my-posts", "/messages", "/admin-support", "/post-following", "/transactions"];
    
    if (privateItems.includes(item.path) && !isAuthenticated) {
      toast.error("Vui lòng đăng nhập để thực hiện tác vụ này");
      saveAuthRedirect({ type: "navigate", path: item.path });
      navigate("/sign-in");
      return;
    }

    if (item.label === "Trang chủ") {
      onDiscoverSelect?.(item.label);
      onNavigateHome?.();
      onCategorySelect?.(0); 
      navigate(item.path);
    } else if (item.id) {
      navigate(`/category/${item.id}`);
    } else {
      navigate(item.path);
    }
  };

  return (
    <aside className={`no-scrollbar sticky top-4 ${height || "max-h-[calc(100vh-2rem)]"} w-[280px] shrink-0 overflow-y-auto rounded-2xl bg-white px-3 pt-0 pb-3 dark:bg-black`}>
      <div className="mb-4 flex items-center gap-3 rounded-xl bg-zinc-100 p-3 dark:bg-zinc-900">
        <Avatar className="size-9 dark:size-9">
          <AvatarImage src="https://i.pravatar.cc/80?img=68" alt="TechCũ" />
          <AvatarFallback>TC</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">TechCycle</p>
          <p className="truncate text-[11px] text-amber-600 dark:text-amber-300">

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

      <div className="my-3 h-px bg-zinc-200 dark:bg-zinc-800" />
      <SectionTitle title="Danh mục" />
      <div className="space-y-1 pb-3">
        {categories.map((cat) => (
          <SidebarLink
            key={cat.categoryId}
            iconSrc={getIcon(cat.name)}
            label={cat.name}
            active={selectedCategoryId === cat.categoryId}
            onClick={() => handleItemClick({ label: cat.name, path: `/category/${cat.categoryId}`, iconSrc: getIcon(cat.name), id: cat.categoryId })}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => navigate("/filter")}
        className="mt-2 flex w-full items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
      >
        Xem thêm
      </button>

      <div className="my-3 h-px bg-zinc-200 dark:bg-zinc-800" />
      {isAuthenticated && (
        <>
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
        </>
      )}
      

      <div className="my-3 h-px bg-zinc-200 dark:bg-zinc-800" />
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
