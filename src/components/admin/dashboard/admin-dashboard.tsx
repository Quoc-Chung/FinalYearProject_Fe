import { FileText, Users, TrendingUp, Eye, PenSquare, UserPlus } from "lucide-react";
import { weeklyData, categoryData, recentPosts, newUsers } from "./mock-data";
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

// Hàm format thời gian
function formatTime(dateStr: string): string {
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
  trend?: { value: string };
  color: "emerald" | "blue" | "violet" | "rose";
}

const StatCard = ({ title, value, icon: Icon, trend, color }: StatCardProps) => {
  const colorClasses = {
    emerald: "from-emerald-500/20 to-emerald-600/10 border-emerald-500/30",
    blue: "from-blue-500/20 to-blue-600/10 border-blue-500/30",
    violet: "from-violet-500/20 to-violet-600/10 border-violet-500/30",
    rose: "from-rose-500/20 to-rose-600/10 border-rose-500/30",
  };

  const iconColors = {
    emerald: "text-emerald-400",
    blue: "text-blue-400",
    violet: "text-violet-400",
    rose: "text-rose-400",
  };
  

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${colorClasses[color]} border backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-xl`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-400">{title}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</p>
            {trend && (
              <div className="mt-2 flex items-center gap-1">
                <TrendingUp className="h-3 w-3 text-emerald-400" />
                <span className="text-xs font-medium text-emerald-400">{trend.value}</span>
              </div>
            )}
          </div>
          <div className={`rounded-xl bg-black/30 p-2 backdrop-blur-sm ${iconColors[color]}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </div>
      <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-white/5 blur-2xl" />
    </div>
  );
};

export function AdminDashboard() {
  const totalPosts = "1,284";
  const newUsersCount = "342";
  const interactionRate = "24.8%";
  const totalViews = "45.2K";
  const categoryDataSorted = [...categoryData].sort((a: { value: number }, b: { value: number }) => b.value - a.value);

  return (
    <div className="space-y-8">
      {/* Hàng thẻ thống kê */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Tổng bài viết"
          value={totalPosts}
          icon={FileText}
          trend={{ value: "+12% tháng này" }}
          color="emerald"
        />
        <StatCard
          title="Người dùng mới"
          value={newUsersCount}
          icon={Users}
          trend={{ value: "+18% tháng này" }}
          color="blue"
        />
        <StatCard
          title="Tỉ lệ tương tác"
          value={interactionRate}
          icon={TrendingUp}
          trend={{ value: "+5.2% tuần qua" }}
          color="violet"
        />
        <StatCard
          title="Tổng lượt xem"
          value={totalViews}
          icon={Eye}
          trend={{ value: "+9% tháng này" }}
          color="rose"
        />
      </div>

      {/* Biểu đồ chính */}
      <div className="grid grid-cols-1 gap-1 lg:grid-cols-2">
        {/* Cột + Đường */}
        <div className="group rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900/80 to-zinc-950/80 p-5 backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/30">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Bài viết & Người dùng mới</h2>
              <p className="mt-0.5 text-xs text-zinc-400">Biểu đồ cột + đường (7 ngày qua)</p>
            </div>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1">
                <span className="inline-block h-2 w-4 rounded bg-emerald-500"></span>
                <span className="text-zinc-400">Bài viết</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-0.5 w-4 rounded-full bg-blue-400"></span>
                <span className="text-zinc-400">Người dùng mới</span>
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={weeklyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#18181b",
                  border: "1px solid #3f3f46",
                  borderRadius: "12px",
                  fontSize: "12px",
                }}
                labelStyle={{ color: "#e4e4e7" }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar dataKey="posts" fill="#10b981" radius={[6, 6, 0, 0]} barSize={32} name="📄 Bài viết" />
              <Line
                type="monotone"
                dataKey="newUsers"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ r: 4, fill: "#3b82f6", strokeWidth: 0 }}
                activeDot={{ r: 6 }}
                name="👥 Người dùng mới"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Biểu đồ tròn */}
        <div className="group rounded-2xl border border-white/10 bg-linear-to-br from-zinc-900/80 to-zinc-950/80 p-5 backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/30">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Bài đăng theo danh mục</h2>
              <p className="mt-0.5 text-xs text-zinc-400">Biểu đồ tròn - thống kê 30 ngày qua</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={340}>
  <PieChart>
    <Pie
      data={categoryDataSorted}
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
        // Lấy màu từ payload (nếu có) hoặc từ mảng gốc theo name
        let color = "#a1a1aa";
        if (payload && payload.color) {
          color = payload.color;
        } else {
          const found = categoryDataSorted.find(item => item.name === name);
          if (found) color = found.color;
        }
        const percentValue = ((percent ?? 0) * 100).toFixed(0);
        return (
          <text
            x={x}
            y={y}
            fill={color}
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
      {categoryDataSorted.map((entry, idx) => (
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
      // @ts-expect-error
      formatter={(value: number) => [`${value} bài viết`, "Số lượng"]}
    />
    <Legend
      verticalAlign="bottom"
      iconType="circle"
      wrapperStyle={{ paddingTop: "16px", fontSize: "10px" }}
      formatter={(value) => {
        const item = categoryDataSorted.find((c) => c.name === value);
        return <span style={{ color: item?.color || "#a1a1aa" }}>{value}</span>;
      }}
    />
  </PieChart>
</ResponsiveContainer>
        </div>
      </div>

      {/* Dòng tóm tắt xu hướng (không liên quan đến AI, hàng chờ, nhật ký) */}
      <div className="rounded-2xl border border-white/5 bg-gradient-to-r from-emerald-500/5 to-blue-500/5 p-4 text-center">
        <div className="flex items-center justify-center gap-3 text-sm">
          <span className="flex items-center gap-1 text-zinc-300">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            Tăng trưởng bài viết:
          </span>
          <span className="font-semibold text-emerald-400">+15.2%</span>
          <span className="mx-2 text-zinc-600">•</span>
          <span className="flex items-center gap-1 text-zinc-300">
            <Users className="h-4 w-4 text-blue-400" />
            Người dùng mới tăng:
          </span>
          <span className="font-semibold text-blue-400">+22.4%</span>
          <span className="mx-2 text-zinc-600">•</span>
          <span className="text-zinc-500">Cập nhật gần nhất: hôm nay, 10:30</span>
        </div>
      </div>


      {/* Hai cột: Bài viết mới (trái) và Người dùng mới (phải) */}
      <div className="grid grid-cols-1 gap-1 lg:grid-cols-2">
        {/* Bài viết mới trong ngày */}
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900/80 to-zinc-950/80 p-5 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">📝 Bài viết mới trong ngày</h2>
              <p className="mt-0.5 text-xs text-zinc-400">Cập nhật gần nhất hôm nay</p>
            </div>
            <PenSquare className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="space-y-3">
            {recentPosts.map((post) => (
              <div key={post.id} className="flex items-start gap-3 rounded-lg bg-white/5 p-3 transition hover:bg-white/10">
                <img src={post.user.avatar} alt="" className="mt-0.5 h-8 w-8 rounded-full object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-white line-clamp-1">{post.title}</p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400">
                    <span>{post.user.name}</span>
                    <span>•</span>
                    <span>{formatTime(post.createdAt)}</span>
                  </div>
                </div>
                <button className="rounded-lg bg-zinc-800 px-2 py-1 text-[10px] font-semibold text-zinc-300 hover:bg-zinc-700">
                  Xem
                </button>
              </div>
            ))}
            {recentPosts.length === 0 && (
              <div className="py-8 text-center text-sm text-zinc-500">Chưa có bài viết mới trong ngày</div>
            )}
          </div>
        </div>

        {/* Người dùng mới trong ngày */}
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900/80 to-zinc-950/80 p-5 backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">👥 Người dùng mới trong ngày</h2>
              <p className="mt-0.5 text-xs text-zinc-400">Họ tên, email, ảnh đại diện</p>
            </div>
            <UserPlus className="h-4 w-4 text-blue-400" />
          </div>
          <div className="space-y-3">
            {newUsers.map((user) => (
              <div key={user.id} className="flex items-center gap-3 rounded-lg bg-white/5 p-3 transition hover:bg-white/10">
                <img src={user.avatar} alt={user.fullName} className="h-9 w-9 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white">{user.fullName}</p>
                  <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                </div>
                <div className="text-right text-[10px] text-zinc-500">
                  {formatTime(user.joinedAt)}
                </div>
              </div>
            ))}
            {newUsers.length === 0 && (
              <div className="py-8 text-center text-sm text-zinc-500">Chưa có người dùng mới hôm nay</div>
            )}
          </div>
        </div>
      </div>

      {/* Dòng tóm tắt xu hướng */}
      <div className="rounded-2xl border border-white/5 bg-gradient-to-r from-emerald-500/5 to-blue-500/5 p-4 text-center">
        <div className="flex items-center justify-center gap-3 text-sm">
          <span className="flex items-center gap-1 text-zinc-300"><TrendingUp className="h-4 w-4 text-emerald-400" />Tăng trưởng bài viết:</span>
          <span className="font-semibold text-emerald-400">+15.2%</span>
          <span className="mx-2 text-zinc-600">•</span>
          <span className="flex items-center gap-1 text-zinc-300"><Users className="h-4 w-4 text-blue-400" />Người dùng mới tăng:</span>
          <span className="font-semibold text-blue-400">+22.4%</span>
          <span className="mx-2 text-zinc-600">•</span>
          <span className="text-zinc-500">Cập nhật gần nhất: hôm nay, 10:30</span>
        </div>
      </div>
    </div>

  );
}