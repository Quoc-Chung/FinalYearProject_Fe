import {
  Bell,
  CircleHelp,
  ExternalLink,
  FileText,
  LogOut,
  MessageCircle,
  Plus,
  PlusCircle,
  Search,
  Settings,
  ShieldAlert,
  Tag,
  User,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { technologicalAdvancement } from "@/assets/logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useAppDispatch, useAppSelector } from "@/store/index";
import { useNavigate } from "react-router-dom";
import { useLogout } from "@/hooks/useLogout";
import { useEffect, useCallback, useState, useRef } from "react";
import {
  loadNotifications,
  loadUnreadCount,
  markAsRead,
  markAllAsRead,
} from "@/store/slices/notificationSlice";
import { useNotificationWebSocket } from "@/hooks/useNotificationWebSocket";
import type { Notification } from "@/api/notification/notificationAPI";
import { getUserMetadata, type UserMetadataResponse } from "@/api/user/userAPI";
import { useSearchParams } from "react-router-dom";
import searchHistoryAPI from "@/api/search-history/searchHistoryAPI";
import { Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { saveAuthRedirect } from "@/utils/auth/auth-redirect";
import { setKeyword, clearKeyword } from "@/store/slices/searchSlice";

function getNotificationIcon(type: Notification["type"]) {
  switch (type) {
    case "CHAT_MESSAGE":
      return MessageCircle;
    case "POST_REACTED":
      return Tag;
    case "POST_COMMENTED":
      return MessageCircle;
    case "COMMENT_REACTED":
      return Tag;
    case "USER_FOLLOWED":
      return User;
    case "POST_APPROVED":
      return FileText;
    case "POST_REJECTED":
      return ShieldAlert;
    default:
      return Bell;
  }
}

function getIconColor(type: Notification["type"]): string {
  switch (type) {
    case "CHAT_MESSAGE":
      return "text-sky-400";
    case "POST_REACTED":
      return "text-rose-400";
    case "POST_COMMENTED":
      return "text-emerald-400";
    case "COMMENT_REACTED":
      return "text-amber-400";
    case "USER_FOLLOWED":
      return "text-violet-400";
    case "POST_APPROVED":
      return "text-emerald-400";
    case "POST_REJECTED":
      return "text-red-400";
    default:
      return "text-zinc-400";
  }
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Vừa xong";
  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHours < 24) return `${diffHours} giờ trước`;
  if (diffDays === 1) return "Hôm qua";
  if (diffDays < 7) return `${diffDays} ngày trước`;
  return date.toLocaleDateString("vi-VN");
}

interface HomeHeaderProps {
  onSearch: (keyword: string) => void;
}

export function HomeHeader({ onSearch }: HomeHeaderProps) {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { notifications, unreadCount, isLoading } = useAppSelector(
    (state) => state.notification,
  );
  const [userMeta, setUserMeta] = useState<UserMetadataResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchParams] = useSearchParams();
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const fetchedUserIdRef = useRef<number | null>(null);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  useNotificationWebSocket();

  useEffect(() => {
    const keyword = searchParams.get("keyword");
    if (keyword !== null) {
      setSearchQuery(keyword);
    } else {
      setSearchQuery("");
    }
  }, [searchParams]);

  useEffect(() => {
    if (!user) {
      setRecentSearches([]);
      return;
    }
    const fetchRecentSearches = async () => {
      try {
        // lấy ra 10 bản ghi gần nhất
        const keywords = await searchHistoryAPI.getRecentSearches(10);
        setRecentSearches(keywords);
      } catch (err) {
        console.error("[HomeHeader] fetch recent searches error:", err);
      }
    };
    fetchRecentSearches();
  }, [user]);

  // Fetch user metadata once when userId changes (only if different user)
  useEffect(() => {
    if (!user?.userId) return;
    if (fetchedUserIdRef.current === user.userId) return;

    fetchedUserIdRef.current = user.userId;
    const fetchUserMeta = async () => {
      try {
        const res = await getUserMetadata();
        if (
          res.status.code === "200" &&
          Array.isArray(res.data) &&
          res.data.length > 0
        ) {
          setUserMeta(res.data[0] as UserMetadataResponse);
        }
      } catch (err) {
        console.error("[HomeHeader] fetch user metadata error:", err);
      }
    };
    fetchUserMeta();
  }, [user?.userId]);

  useEffect(() => {
    if (user) {
      dispatch(loadUnreadCount());
      dispatch(loadNotifications({ page: 0, size: 10 }));
    }
  }, [user, dispatch]);

  const handleMarkAllAsRead = useCallback(() => {
    dispatch(markAllAsRead());
  }, [dispatch]);

  const handleNotificationClick = useCallback(
    (notification: Notification) => {
      if (!notification.isRead) {
        dispatch(markAsRead(notification.notificationId));
      }
      if (notification.targetUrl) {
        navigate(notification.targetUrl);
      }
    },
    [dispatch, navigate],
  );

  const goToMessages = () => {
    navigate("/messages");
  };

  const goToProfile = () => {
    navigate("/profile");
  };

  const goToHelpFeedback = () => {
    navigate("/help/phan-hoi-bao-loi");
  };

  const goToCreatePost = () => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để tạo bài đăng");
      saveAuthRedirect({ type: "navigate", path: "/create-post" });
      navigate("/sign-in");
      return;
    }
    navigate("/create-post");
  };

  const goToAccountSettings = () => {
    navigate("/settings/account");
  };

  const goToEditProfile = () => {
    navigate("/edit-profile");
  };

  const goToAllNotifications = () => {
    navigate("/notifications");
  };

  const handleLogout = useLogout();

  const handleSearch = useCallback(
    (value: string) => {
      setSearchQuery(value);
      setShowSearchDropdown(value.length > 0 || isFocused);
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      searchTimeoutRef.current = setTimeout(async () => {
        if (value.trim()) {
          try {
            await searchHistoryAPI.saveSearch({ keyword: value.trim() });
            const updatedSearches =
              await searchHistoryAPI.getRecentSearches(10);
            setRecentSearches(updatedSearches);
          } catch (err) {
            console.error("[HomeHeader] save search error:", err);
          }
          dispatch(setKeyword(value.trim()));
        } else {
          dispatch(clearKeyword());
        }
      }, 800);
    },
    [navigate, isFocused],
  );
  const handleSearchSubmit = useCallback(
    async (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        if (searchTimeoutRef.current) {
          clearTimeout(searchTimeoutRef.current);
        }
        const value = searchQuery.trim();
        if (value) {
          try {
            await searchHistoryAPI.saveSearch({ keyword: value });
            const updatedSearches =
              await searchHistoryAPI.getRecentSearches(10);
            setRecentSearches(updatedSearches);
          } catch (err) {
            console.error("[HomeHeader] save search error:", err);
          }
          dispatch(setKeyword(value));
        } else {
          dispatch(clearKeyword());
        }
        setShowSearchDropdown(false);
      }
    },
    [navigate, searchQuery],
  );

  const handleSearchFromDropdown = async (keyword: string) => {
    try {
      await searchHistoryAPI.saveSearch({ keyword });
      const updatedSearches = await searchHistoryAPI.getRecentSearches(10);
      setRecentSearches(updatedSearches);
    } catch (err) {
      console.error("[HomeHeader] save search error:", err);
    }
    setSearchQuery(keyword);
    setShowSearchDropdown(false);
    dispatch(setKeyword(keyword));
  };

  const handleClearSearchHistory = async () => {
    try {
      await searchHistoryAPI.clearSearchHistory();
      setRecentSearches([]);
    } catch (err) {
      console.error("[HomeHeader] clear search history error:", err);
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
    if (recentSearches.length > 0) {
      setShowSearchDropdown(true);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    setTimeout(() => setShowSearchDropdown(false), 200);
  };
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/90 backdrop-blur dark:border-zinc-800/80 dark:bg-[#09090b]/90">
      <div className="mx-auto flex h-[60px] w-full max-w-[1500px] items-center gap-4 px-4">
        <div className="group flex w-[200px] h-[70%] items-center gap-3 rounded-2xl  px-4 py-3 shadow-lg backdrop-blur transition-all duration-300  hover:shadow-cyan-500/10">
          <div className="relative">
            <img
              src={technologicalAdvancement}
              alt="Techcycle logo"
              className="size-10 rounded-full object-cover ring-2 ring-cyan-500/30 transition-transform duration-300 group-hover:scale-110 dark:ring-cyan-500/30"
            />

            <div className="absolute inset-0 rounded-full bg-cyan-400/10 blur-md dark:bg-cyan-400/10"></div>
          </div>

          <div className="flex flex-col">
            <p className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              TECHCYCLE
            </p>

            <span className="text-xs text-zinc-500 dark:text-zinc-400"></span>
          </div>
        </div>

        <div className="flex flex-1 justify-center px-4">
          <div className="relative w-full max-w-[580px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <Input
              ref={searchInputRef}
              placeholder="Find anything"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onKeyDown={handleSearchSubmit}
              onFocus={handleFocus}
              onBlur={handleBlur}
              className="h-10 rounded-full border-zinc-200 bg-zinc-50 pl-9 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus-visible:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  dispatch(clearKeyword());
                }}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              >
                <X className="size-4" />
              </button>
            )}

            {/* Recent searches dropdown */}
            {showSearchDropdown &&
              recentSearches.length > 0 &&
              !searchQuery &&
              user && (
                <div className="absolute top-full left-0 right-0 mt-2 rounded-xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-900 z-50">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-200 dark:border-zinc-800">
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Tìm kiếm gần đây
                    </span>
                    <button
                      type="button"
                      onClick={handleClearSearchHistory}
                      className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 flex items-center gap-1"
                    >
                      <Trash2 className="size-3" />
                      Xóa
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto py-1">
                    {recentSearches.map((keyword, index) => (
                      <button
                        key={`${keyword}-${index}`}
                        type="button"
                        onClick={() => handleSearchFromDropdown(keyword)}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <Clock className="size-4 text-zinc-400 dark:text-zinc-500" />
                        <span className="truncate">{keyword}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
          </div>
        </div>

        <div className="flex w-[280px] items-center justify-end gap-2">
          {user && (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative rounded-full text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    title="Thông báo"
                  >
                    <Bell className="size-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={10}
                  className="no-scrollbar w-[min(calc(100vw-2rem),380px)] max-w-[380px] rounded-xl border-zinc-200 bg-white p-0 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                >
                  <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-800">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Thông báo
                    </p>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        className="text-xs font-medium text-emerald-600 transition hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300"
                      >
                        Đánh dấu đã đọc
                      </button>
                    )}
                  </div>
                  <div className="no-scrollbar max-h-[min(420px,calc(100vh-200px))] overflow-y-auto">
                    {isLoading && notifications.length === 0 ? (
                      <div className="flex items-center justify-center py-10">
                        <div className="size-6 animate-spin rounded-full border-2 border-zinc-300 border-t-cyan-500 dark:border-zinc-600 dark:border-t-cyan-500" />
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 text-zinc-500 dark:text-zinc-500">
                        <Bell className="mb-2 size-10 opacity-30" />
                        <p className="text-sm">Chưa có thông báo nào</p>
                      </div>
                    ) : (
                      notifications.map((item) => {
                        const Icon = getNotificationIcon(item.type);
                        const iconClass = getIconColor(item.type);
                        return (
                          <button
                            key={item.notificationId}
                            type="button"
                            onClick={() => handleNotificationClick(item)}
                            className={[
                              "flex w-full gap-3 border-b border-zinc-200 px-3 py-3 text-left transition hover:bg-zinc-50 dark:border-zinc-800/80 dark:hover:bg-zinc-800/60",
                              !item.isRead
                                ? "bg-zinc-100 dark:bg-zinc-800/30"
                                : "",
                            ].join(" ")}
                          >
                            <div
                              className={[
                                "grid size-10 shrink-0 place-items-center rounded-xl bg-zinc-100 dark:bg-zinc-800",
                                iconClass,
                              ].join(" ")}
                            >
                              <Icon className="size-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm leading-snug text-zinc-900 dark:text-zinc-100">
                                {item.title}
                              </p>
                              {item.content && (
                                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                                  {item.content}
                                </p>
                              )}
                              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                                {formatTimeAgo(item.createdAt)}
                              </p>
                            </div>
                            {!item.isRead ? (
                              <span
                                className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-500"
                                aria-hidden
                              />
                            ) : null}
                          </button>
                        );
                      })
                    )}
                  </div>

                  <DropdownMenuSeparator className="m-0 bg-zinc-200 dark:bg-zinc-800" />
                  <DropdownMenuItem
                    className="cursor-pointer justify-center rounded-none py-3 text-sm text-zinc-700 focus:bg-zinc-100 focus:text-zinc-900 dark:text-zinc-300 dark:focus:bg-zinc-800 dark:focus:text-zinc-100"
                    onClick={goToAllNotifications}
                  >
                    Xem tất cả thông báo
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
          {user && (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                onClick={goToMessages}
              >
                <MessageCircle className="size-5" />
              </Button>
              <Button
                className="h-9 rounded-full bg-white px-4 text-zinc-900 hover:bg-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                onClick={goToCreatePost}
              >
                <Plus className="size-4" />
                Create
              </Button>
            </>
          )}
          {user ? (
            <DropdownMenu
              onOpenChange={(open) => {
                if (open) {
                  // Refresh user metadata when dropdown opens
                  const fetchUserMeta = async () => {
                    try {
                      const res = await getUserMetadata();
                      if (
                        res.status.code === "200" &&
                        Array.isArray(res.data) &&
                        res.data.length > 0
                      ) {
                        setUserMeta(res.data[0] as UserMetadataResponse);
                      }
                    } catch (err) {
                      console.error(
                        "[HomeHeader] refresh user metadata error:",
                        err,
                      );
                    }
                  };
                  fetchUserMeta();
                }
              }}
            >
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500"
                >
                  <Avatar className="size-8 border border-zinc-200 dark:border-zinc-700/80">
                    <Avatar className="size-9 border border-zinc-200 dark:border-zinc-700">
                      <AvatarImage
                        src={
                          user?.avatarUrl ||
                          `https://i.pravatar.cc/90?img=${Math.floor(Math.random() * 70)}`
                        }
                        alt={user?.fullName || "User"}
                      />
                      <AvatarFallback>
                        {user?.fullName?.slice(0, 2).toUpperCase() || "TC"}
                      </AvatarFallback>
                    </Avatar>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={10}
                className="no-scrollbar w-80 min-w-80 rounded-xl border-zinc-200 bg-white p-0 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                <div className="p-3">
                  <div className="mb-3 flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5 dark:border-zinc-700 dark:bg-zinc-800/60">
                    <Avatar className="size-9 border border-zinc-200 dark:border-zinc-700">
                      <AvatarImage
                        src={
                          user?.avatarUrl ||
                          `https://i.pravatar.cc/90?img=${Math.floor(Math.random() * 70)}`
                        }
                        alt={user?.fullName || "User"}
                      />
                      <AvatarFallback>
                        {user?.fullName?.slice(0, 2).toUpperCase() || "TC"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {user?.fullName || "Người dùng"}
                      </p>
                      <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">
                        {user?.email || "Chưa có email"}
                      </p>
                    </div>
                  </div>

                  <div className="mb-2 grid grid-cols-3 gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-2 text-center dark:border-zinc-700 dark:bg-zinc-800/40">
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {userMeta?.countPost ?? 0}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Bài đăng
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {userMeta?.countUserFollow ?? 0}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Theo dõi
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {(userMeta?.ratingScore ?? 0) > 0
                          ? `${(userMeta?.ratingScore ?? 0).toFixed(1)}★`
                          : "0.0"}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        Đánh giá
                      </p>
                    </div>
                  </div>
                </div>

                <DropdownMenuSeparator className="bg-zinc-200 dark:bg-zinc-700/80" />

                <div className="p-2">
                  <DropdownMenuItem
                    className="gap-2.5 rounded-md px-2 py-2 text-zinc-700 focus:bg-zinc-100 focus:text-zinc-900 dark:text-zinc-200 dark:focus:bg-zinc-800 dark:focus:text-zinc-100"
                    onClick={goToProfile}
                  >
                    <User className="size-4 text-zinc-500 dark:text-zinc-400" />
                    <span className="text-sm">Xem hồ sơ cá nhân</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-2.5 rounded-md px-2 py-2 text-zinc-700 focus:bg-zinc-100 focus:text-zinc-900 dark:text-zinc-200 dark:focus:bg-zinc-800 dark:focus:text-zinc-100"
                    onClick={goToEditProfile}
                  >
                    <ExternalLink className="size-4 text-zinc-500 dark:text-zinc-400" />
                    <div>
                      <p className="text-sm">Chỉnh sửa hồ sơ</p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-500">
                        Avatar, tên, địa chỉ giao dịch
                      </p>
                    </div>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-zinc-200 dark:bg-zinc-700/80" />

                  <DropdownMenuItem className="gap-2.5 rounded-md px-2 py-2 text-zinc-700 focus:bg-zinc-100 focus:text-zinc-900 dark:text-zinc-200 dark:focus:bg-zinc-800 dark:focus:text-zinc-100">
                    <FileText className="size-4 text-zinc-500 dark:text-zinc-400" />
                    <span className="text-sm">Bài đăng của tôi</span>
                    <span className="ml-auto inline-flex size-5 items-center justify-center rounded-full bg-blue-600/80 text-[11px] font-semibold text-white">
                      3
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-2.5 rounded-md px-2 py-2 text-zinc-700 focus:bg-zinc-100 focus:text-zinc-900 dark:text-zinc-200 dark:focus:bg-zinc-800 dark:focus:text-zinc-100"
                    onClick={goToCreatePost}
                  >
                    <PlusCircle className="size-4 text-zinc-500 dark:text-zinc-400" />
                    <span className="text-sm">Tạo bài đăng mới</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    className="gap-2.5 rounded-md px-2 py-2 text-zinc-700 focus:bg-zinc-100 focus:text-zinc-900 dark:text-zinc-200 dark:focus:bg-zinc-800 dark:focus:text-zinc-100"
                    onClick={goToAccountSettings}
                  >
                    <Settings className="size-4 text-zinc-500 dark:text-zinc-400" />
                    <span className="text-sm">Cài đặt tài khoản</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="gap-2.5 rounded-md px-2 py-2 text-zinc-700 focus:bg-zinc-100 focus:text-zinc-900 dark:text-zinc-200 dark:focus:bg-zinc-800 dark:focus:text-zinc-100"
                    onClick={goToHelpFeedback}
                  >
                    <CircleHelp className="size-4 text-zinc-500 dark:text-zinc-400" />
                    <span className="text-sm">Trợ giúp & phản hồi</span>
                  </DropdownMenuItem>
                </div>

                <DropdownMenuSeparator className="bg-zinc-200 dark:bg-zinc-700/80" />
                <div className="p-2">
                  <DropdownMenuItem
                    className="gap-2.5 rounded-md px-2 py-2 text-rose-600 focus:bg-rose-50 focus:text-rose-700 dark:text-rose-400 dark:focus:bg-rose-500/10 dark:focus:text-rose-300"
                    onClick={handleLogout}
                  >
                    <LogOut className="size-4" />
                    <span className="text-sm">Đăng xuất</span>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                className="rounded-full text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                onClick={() => navigate("/sign-in")}
              >
                Đăng nhập
              </Button>
              <Button
                className="h-9 rounded-full bg-zinc-900 px-4 font-semibold text-zinc-100 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                onClick={() => navigate("/sign-up")}
              >
                Đăng ký
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
