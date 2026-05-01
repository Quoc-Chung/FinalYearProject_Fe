
// Dữ liệu tuần cho biểu đồ kết hợp
export const weeklyData = [
    { name: "T2", posts: 48, newUsers: 12 },
    { name: "T3", posts: 52, newUsers: 18 },
    { name: "T4", posts: 61, newUsers: 24 },
    { name: "T5", posts: 70, newUsers: 28 },
    { name: "T6", posts: 78, newUsers: 33 },
    { name: "T7", posts: 85, newUsers: 38 },
    { name: "CN", posts: 92, newUsers: 42 },
  ];
  
  // Dữ liệu cho biểu đồ tròn (phân bố bài viết theo danh mục)
  export const categoryData = [
    { name: "Điện thoại", value: 342, color: "#10b981" },
    { name: "Laptop / PC", value: 287, color: "#3b82f6" },
    { name: "Máy ảnh", value: 198, color: "#f59e0b" },
    { name: "Âm thanh", value: 156, color: "#8b5cf6" },
    { name: "Gaming", value: 124, color: "#ec489a" },
    { name: "Khác", value: 127, color: "#6b7280" },
  ];
  
  // Mock data: bài viết mới trong ngày (dựa trên entity Post)
  export const recentPosts = [
    {
      id: 101,
      title: "iPhone 15 Pro Max 256GB chính hãng",
      user: { name: "Nguyễn Văn An", avatar: "https://i.pravatar.cc/150?img=1" },
      createdAt: "2025-04-30T08:30:00",
    },
    {
      id: 102,
      title: "MacBook Air M2 13 inch",
      user: { name: "Trần Thị Bình", avatar: "https://i.pravatar.cc/150?img=2" },
      createdAt: "2025-04-30T09:15:00",
    },
    {
      id: 103,
      title: "Tai nghe Sony WH-1000XM5",
      user: { name: "Lê Văn Cường", avatar: "https://i.pravatar.cc/150?img=3" },
      createdAt: "2025-04-30T10:00:00",
    },
    {
      id: 104,
      title: "Bàn phím cơ Logitech MX Mechanical",
      user: { name: "Phạm Thị Dung", avatar: "https://i.pravatar.cc/150?img=4" },
      createdAt: "2025-04-30T11:20:00",
    },
  ];

  
// Mock data: người dùng mới trong ngày
export const newUsers = [
    {
      id: 201,
      fullName: "Nguyễn Văn An",
      email: "an.nguyen@example.com",
      avatar: "https://i.pravatar.cc/150?img=1",
      joinedAt: "2025-04-30T07:45:00",
    },
    {
      id: 202,
      fullName: "Trần Thị Bình",
      email: "binh.tran@example.com",
      avatar: "https://i.pravatar.cc/150?img=2",
      joinedAt: "2025-04-30T08:20:00",
    },
    {
      id: 203,
      fullName: "Lê Văn Cường",
      email: "cuong.le@example.com",
      avatar: "https://i.pravatar.cc/150?img=3",
      joinedAt: "2025-04-30T09:10:00",
    },
    {
      id: 204,
      fullName: "Phạm Thị Dung",
      email: "dung.pham@example.com",
      avatar: "https://i.pravatar.cc/150?img=4",
      joinedAt: "2025-04-30T10:30:00",
    },
    {
      id: 205,
      fullName: "Hoàng Văn Em",
      email: "em.hoang@example.com",
      avatar: "https://i.pravatar.cc/150?img=5",
      joinedAt: "2025-04-30T11:00:00",
    },
  ];