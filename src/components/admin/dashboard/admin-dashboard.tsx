import { FileText, Users, TrendingUp, AlertTriangle, PenSquare, UserPlus } from "lucide-react";
import { useState, useEffect } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  getDashboardStats,
  getWeeklyStats,
  getCategoryStats,
  getRecentPosts,
  getRecentUsers,
  type DashboardStats,
  type DailyStats,
  type CategoryStats,
  type RecentPost,
  type RecentUser,
} from "@/api/dashboard/dashboardAPI";

// Hàm format thời gian
function formatTime(dateStr: string): string {
  if (!dateStr) return "N/A";
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return `${diff} giây trước`;
  if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
  return date.toLocaleDateString("vi-VN");
}

// Định nghĩa props cho thẻ thống kê
interface StatCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  trend?: { value: string; isPositive: boolean };
  color: "emerald" | "blue" | "violet" | "rose";
}

const StatCard = ({ title, value, icon: Icon, trend, color }: StatCardProps) => {
  const colorClasses = {
    emerald: "from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 dark:from-emerald-500/20 dark:to-emerald-600/10 dark:border-emerald-500/30",
    blue: "from-blue-500/20 to-blue-600/10 border-blue-500/30 dark:from-blue-500/20 dark:to-blue-600/10 dark:border-blue-500/30",
    violet: "from-violet-500/20 to-violet-600/10 border-violet-500/30 dark:from-violet-500/20 dark:to-violet-600/10 dark:border-violet-500/30",
    rose: "from-rose-500/20 to-rose-600/10 border-rose-500/30 dark:from-rose-500/20 dark:to-rose-600/10 dark:border-rose-500/30",
  };

  const iconColors = {
    emerald: "text-emerald-500 dark:text-emerald-400",
    blue: "text-blue-500 dark:text-blue-400",
    violet: "text-violet-500 dark:text-violet-400",
    rose: "text-rose-500 dark:text-rose-400",
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${colorClasses[color]} border backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-xl`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">{title}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">{value}</p>
            {trend && trend.value && (
              <div className="mt-2 flex items-center gap-1">
                <TrendingUp className={`h-3 w-3 ${trend.isPositive ? "text-emerald-500 dark:text-emerald-400" : "text-rose-500 dark:text-rose-400"}`} />
                <span className={`text-xs font-medium ${trend.isPositive ? "text-emerald-500 dark:text-emerald-400" : "text-rose-500 dark:text-rose-400"}`}>
                  {trend.value}
                </span>
              </div>
            )}
          </div>
          <div className={`rounded-xl p-2 backdrop-blur-sm ${iconColors[color]}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </div>
      <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/5 blur-2xl dark:bg-white/5" />
    </div>
  );
};

// Component Skeleton cho loading state
function StatCardSkeleton() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-200/50 to-zinc-300/50 border border-zinc-200 backdrop-blur-sm animate-pulse dark:from-zinc-800/50 dark:to-zinc-900/50 dark:border-zinc-800">
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="h-4 w-24 rounded bg-zinc-300 dark:bg-zinc-700" />
            <div className="h-8 w-16 rounded bg-zinc-300 dark:bg-zinc-700" />
            <div className="h-3 w-20 rounded bg-zinc-300 dark:bg-zinc-700" />
          </div>
          <div className="h-10 w-10 rounded-xl bg-zinc-300 dark:bg-zinc-700" />
        </div>
      </div>
    </div>
  );
}

export function AdminDashboard() {
  // State cho dữ liệu dashboard
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [weeklyStats, setWeeklyStats] = useState<DailyStats[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);
  const [recentPosts, setRecentPosts] = useState<RecentPost[]>([]);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);

  // Loading states
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingWeekly, setLoadingWeekly] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);

  // Fetch tất cả dữ liệu
  useEffect(() => {
    const fetchDashboardData = async () => {
      // Fetch stats
      try {
        setLoadingStats(true);
        const statsRes = await getDashboardStats();
        if (statsRes && statsRes.status && statsRes.status.code === "200" && statsRes.data && Array.isArray(statsRes.data) && statsRes.data.length > 0) {
          setStats(statsRes.data[0]);
        }
      } catch (err) {
        console.error("[AdminDashboard] Error fetching stats:", err);
      } finally {
        setLoadingStats(false);
      }

      // Fetch weekly stats
      try {
        setLoadingWeekly(true);
        const weeklyRes = await getWeeklyStats();
        if (weeklyRes && weeklyRes.data) {
          const data = weeklyRes.data as unknown;
          setWeeklyStats(Array.isArray(data) ? (data as DailyStats[]) : []);
        }
      } catch (err) {
        console.error("[AdminDashboard] Error fetching weekly stats:", err);
      } finally {
        setLoadingWeekly(false);
      }

      // Fetch category stats
      try {
        setLoadingCategories(true);
        const categoryRes = await getCategoryStats();
        if (categoryRes && categoryRes.data) {
          const data = categoryRes.data as unknown;
          setCategoryStats(Array.isArray(data) ? (data as CategoryStats[]) : []);
        }
      } catch (err) {
        console.error("[AdminDashboard] Error fetching category stats:", err);
      } finally {
        setLoadingCategories(false);
      }

      // Fetch recent posts
      try {
        setLoadingPosts(true);
        const postsRes = await getRecentPosts(5);
        if (postsRes && postsRes.data) {
          const data = postsRes.data as unknown;
          setRecentPosts(Array.isArray(data) ? (data as RecentPost[]) : []);
        }
      } catch (err) {
        console.error("[AdminDashboard] Error fetching recent posts:", err);
      } finally {
        setLoadingPosts(false);
      }

      // Fetch recent users
      try {
        setLoadingUsers(true);
        const usersRes = await getRecentUsers(5);
        if (usersRes && usersRes.data) {
          const data = usersRes.data as unknown;
          setRecentUsers(Array.isArray(data) ? (data as RecentUser[]) : []);
        }
      } catch (err) {
        console.error("[AdminDashboard] Error fetching recent users:", err);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Format số với dấu phẩy
  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null) return "0";
    return num.toLocaleString("vi-VN");
  };

  // Format percentage
  const formatPercentage = (num: number | undefined | null): string => {
    if (num === undefined || num === null) return "0%";
    const sign = num >= 0 ? "+" : "";
    return `${sign}${num.toFixed(1)}%`;
  };

  // Format price
  const formatPrice = (priceStr: string): string => {
    if (!priceStr) return "N/A";
    return priceStr;
  };

  // Map category stats cho biểu đồ tròn
  const categoryColors = ["#10b981", "#3b82f6", "#8b5cf6", "#f43f5e", "#f59e0b", "#06b6d4", "#ec4899", "#84cc16"];
  const pieChartData = categoryStats.slice(0, 6).map((cat, idx) => ({
    name: cat.categoryName,
    value: cat.postCount,
    color: categoryColors[idx % categoryColors.length],
  }));

  // Map weekly stats cho biểu đồ
  const chartData = weeklyStats.length > 0
    ? weeklyStats.map(day => ({
        name: day.dayName,
        posts: day.posts,
        newUsers: day.newUsers,
      }))
    : [
        { name: "T2", posts: 0, newUsers: 0 },
        { name: "T3", posts: 0, newUsers: 0 },
        { name: "T4", posts: 0, newUsers: 0 },
        { name: "T5", posts: 0, newUsers: 0 },
        { name: "T6", posts: 0, newUsers: 0 },
        { name: "T7", posts: 0, newUsers: 0 },
        { name: "CN", posts: 0, newUsers: 0 },
      ];

  // Get status color
  const getStatusColor = (status: string): string => {
    switch (status) {
      case "APPROVED": return "text-emerald-400";
      case "PENDING": return "text-amber-400";
      case "SOLD": return "text-sky-400";
      case "REJECTED": return "text-rose-400";
      case "VIOLATION": return "text-red-400";
      default: return "text-zinc-400";
    }
  };

  // Get user status color
  const getUserStatusColor = (status: string): string => {
    switch (status) {
      case "ACTIVE": return "bg-emerald-500";
      case "INACTIVE": return "bg-zinc-500";
      case "BANNED": return "bg-rose-500";
      default: return "bg-zinc-500";
    }
  };

  return (
    <div className="space-y-8">
      {/* Hàng thẻ thống kê */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {loadingStats ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : stats ? (
          <>
            <StatCard
              title="Tổng bài viết"
              value={formatNumber(stats.totalPosts)}
              icon={FileText}
              trend={{ value: formatPercentage(stats.postsGrowth), isPositive: stats.postsGrowth >= 0 }}
              color="emerald"
            />
            <StatCard
              title="Người dùng mới"
              value={formatNumber(stats.totalUsers)}
              icon={Users}
              trend={{ value: formatPercentage(stats.usersGrowth), isPositive: stats.usersGrowth >= 0 }}
              color="blue"
            />
            <StatCard
              title="Số bài viết đánh dấu đã bán"
              value={formatNumber(stats.soldPosts)}
              icon={TrendingUp}
              trend={{ value: `${stats.viewsToday} lượt xem hôm nay`, isPositive: true }}
              color="violet"
            />
            <StatCard
              title="Số bài viết vi phạm"
              value={formatNumber(stats.violatedPosts)}
              icon={AlertTriangle}
              trend={{ value: formatPercentage(stats.viewsGrowth), isPositive: stats.viewsGrowth >= 0 }}
              color="rose"
            />
          </>
        ) : (
          <>
            <StatCard title="Tổng bài viết" value="-" icon={FileText} color="emerald" />
            <StatCard title="Người dùng mới" value="-" icon={Users} color="blue" />
            <StatCard title="Số bài viết đánh dấu đã bán" value="-" icon={TrendingUp} color="violet" />
            <StatCard title="Số bài viết vi phạm" value="-" icon={AlertTriangle} color="rose" />
          </>
        )}
      </div>

      {/* Biểu đồ chính */}
      <div className="grid grid-cols-1 gap-1 lg:grid-cols-2">
        {/* Cột + Đường */}
        <div className="group rounded-2xl border border-zinc-200 bg-white p-5 backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/30 dark:border-white/10 dark:bg-gradient-to-br dark:from-zinc-900/80 dark:to-zinc-950/80">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Bài viết & Người dùng mới</h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Biểu đồ cột + đường (7 ngày qua)</p>
            </div>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-4 rounded bg-emerald-500"></span>
                <span className="text-zinc-600 dark:text-zinc-400">Bài viết</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-0.5 w-4 rounded-full bg-blue-400"></span>
                <span className="text-zinc-600 dark:text-zinc-400">Người dùng mới</span>
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-[#334155]" />
              <XAxis dataKey="name" stroke="#71717a" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} className="dark:stroke-[#94a3b8]" />
              <YAxis stroke="#71717a" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} domain={[0, "auto"]} className="dark:stroke-[#94a3b8]" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e4e4e7",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "#18181b" }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar dataKey="posts" fill="#10b981" radius={[6, 6, 0, 0]} barSize={32} name="Bài viết" />
              <Line
                type="monotone"
                dataKey="newUsers"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ r: 4, fill: "#3b82f6", strokeWidth: 0 }}
                activeDot={{ r: 6 }}
                name="Người dùng mới"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Biểu đồ tròn */}
        <div className="group rounded-2xl border border-zinc-200 bg-white p-5 backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/30 dark:border-white/10 dark:bg-gradient-to-br dark:from-zinc-900/80 dark:to-zinc-950/80">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Bài đăng theo danh mục</h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Biểu đồ tròn - thống kê 30 ngày qua</p>
            </div>
          </div>
          {loadingCategories ? (
            <div className="space-y-3">
              {/* Pie chart skeleton */}
              <div className="relative mx-auto h-[200px] w-[200px] animate-pulse rounded-full bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-800 dark:to-zinc-700">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-16 w-16 rounded-full bg-zinc-300 dark:bg-zinc-600" />
                </div>
              </div>
              {/* Legend skeleton */}
              <div className="flex flex-wrap justify-center gap-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="h-3 w-3 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-700" />
                    <div className="h-3 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                  </div>
                ))}
              </div>
              {/* Stats skeleton */}
              <div className="space-y-2 pt-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-zinc-100 p-3 dark:bg-zinc-800/50">
                    <div className="h-4 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                    <div className="h-4 w-12 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                  </div>
                ))}
              </div>
            </div>
          ) : pieChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={340}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ cx, cy, midAngle, outerRadius, percent, name, payload }) => {
                    const RADIAN = Math.PI / 180;
                    const radius = outerRadius + 25;
                    const x = cx + radius * Math.cos((midAngle ?? 0) * RADIAN);
                    const y = cy + radius * Math.sin((midAngle ?? 0) * RADIAN);
                    const percentValue = ((percent ?? 0) * 100).toFixed(0);
                    return (
                      <text
                        x={x}
                        y={y}
                        fill={payload?.color || "#a1a1aa"}
                        fontSize={9}
                        fontWeight="500"
                        textAnchor={x > cx ? "start" : "end"}
                        dominantBaseline="central"
                      >
                        {`${name} ${percentValue}%`}
                      </text>
                    );
                  }}
                  labelLine={{ stroke: "#6b7280", strokeWidth: 1.5, strokeDasharray: "2 2" }}
                  stroke="none"
                >
                  {pieChartData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #3f3f46",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(value) => [`${value} bài viết`]}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ paddingTop: "16px", fontSize: "10px" }}
                  formatter={(value) => {
                    const item = pieChartData.find((c) => c.name === value);
                    return <span style={{ color: item?.color || "#a1a1aa" }}>{value}</span>;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-[340px] items-center justify-center text-zinc-500">
              Chưa có dữ liệu danh mục
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-1 lg:grid-cols-2">
        {/* Bài viết mới gần đây */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 backdrop-blur-sm dark:border-white/10 dark:bg-gradient-to-br dark:from-zinc-900/80 dark:to-zinc-950/80">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Bài viết mới gần đây</h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Cập nhật gần nhất</p>
            </div>
            <PenSquare className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
          </div>
          <div className="space-y-3">
            {loadingPosts ? (
              <>
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="flex items-start gap-3 rounded-lg bg-zinc-100 p-3 animate-pulse dark:bg-white/5">
                    <div className="h-8 w-8 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-3/4 rounded bg-zinc-200 dark:bg-zinc-700" />
                      <div className="h-3 w-1/2 rounded bg-zinc-200 dark:bg-zinc-700" />
                    </div>
                  </div>
                ))}
              </>
            ) : recentPosts.length > 0 ? (
              recentPosts.slice(0, 4).map((post) => (
                <div key={post.postId} className="flex items-start gap-3 rounded-lg bg-zinc-50 p-3 transition hover:bg-zinc-100 dark:bg-white/5 dark:hover:bg-white/10">
                  {post.authorAvatar ? (
                    <img src={post.authorAvatar} alt="" className="mt-0.5 h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">
                      {post.authorName?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-zinc-900 line-clamp-1 dark:text-white">{post.title}</p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span>{post.authorName}</span>
                      <span>•</span>
                      <span className={getStatusColor(post.status)}>{post.status}</span>
                      <span>•</span>
                      <span>{formatTime(post.createdAt)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{formatPrice(post.price)}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-sm text-zinc-500">Chưa có bài viết nào</p>
            )}
          </div>
        </div>

        {/* Người dùng mới gần đây */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 backdrop-blur-sm dark:border-white/10 dark:bg-gradient-to-br dark:from-zinc-900/80 dark:to-zinc-950/80">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-white">Người dùng mới gần đây</h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Họ tên, email, ảnh đại diện</p>
            </div>
            <UserPlus className="h-4 w-4 text-blue-500 dark:text-blue-400" />
          </div>
          <div className="space-y-3">
            {loadingUsers ? (
              <>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg bg-zinc-100 p-3 animate-pulse dark:bg-white/5">
                    <div className="h-9 w-9 rounded-full bg-zinc-200 dark:bg-zinc-700" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-700" />
                      <div className="h-3 w-32 rounded bg-zinc-200 dark:bg-zinc-700" />
                    </div>
                  </div>
                ))}
              </>
            ) : recentUsers.length > 0 ? (
              recentUsers.slice(0, 3).map((user) => (
                <div key={user.userId} className="flex items-center gap-3 rounded-lg bg-zinc-50 p-3 transition hover:bg-zinc-100 dark:bg-white/5 dark:hover:bg-white/10">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.fullName} className="h-9 w-9 rounded-full object-cover" />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">
                      {user.fullName?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-zinc-900 truncate dark:text-white">{user.fullName}</p>
                      <span className={`h-2 w-2 rounded-full ${getUserStatusColor(user.status)}`} />
                    </div>
                    <p className="text-xs text-zinc-500 truncate dark:text-zinc-400">{user.email}</p>
                  </div>
                  <div className="text-right text-[10px] text-zinc-400 dark:text-zinc-500">
                    {formatTime(user.createdAt)}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-sm text-zinc-500">Chưa có người dùng nào</p>
            )}
          </div>
        </div>
      </div>

      {/* Dòng tóm tắt xu hướng */}
      <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-center dark:border-white/5 dark:bg-gradient-to-r dark:from-emerald-500/5 dark:to-blue-500/5">
        <div className="flex items-center justify-center gap-3 text-sm flex-wrap">
          <span className="flex items-center gap-1 text-zinc-600 dark:text-zinc-300">
            <TrendingUp className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            Tăng trưởng bài viết:
          </span>
          <span className={`font-semibold ${(stats?.postsGrowth ?? 0) >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
            {stats ? formatPercentage(stats.postsGrowth) : "N/A"}
          </span>
          <span className="mx-2 text-zinc-400 dark:text-zinc-600">•</span>
          <span className="flex items-center gap-1 text-zinc-600 dark:text-zinc-300">
            <Users className="h-4 w-4 text-blue-500 dark:text-blue-400" />
            Người dùng mới tăng:
          </span>
          <span className={`font-semibold ${(stats?.usersGrowth ?? 0) >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
            {stats ? formatPercentage(stats.usersGrowth) : "N/A"}
          </span>
          <span className="mx-2 text-zinc-400 dark:text-zinc-600">•</span>
          <span className="text-zinc-500 dark:text-zinc-400">
            Bài chờ duyệt: {stats?.pendingPosts ?? 0} • Báo cáo: {stats?.pendingReports ?? 0}
          </span>
        </div>
      </div>
    </div>
  );
}
