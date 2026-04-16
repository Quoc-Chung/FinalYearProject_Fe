import {
  Bell,
  Bookmark,
  Compass,
  Flame,
  Gamepad2,
  Headphones,
  Home,
  Image as ImageIcon,
  Laptop,
  MessageCircle,
  Monitor,
  Plus,
  Search,
  Shield,
  Smartphone,
  Tv,
} from "lucide-react"
import type { SidebarItem } from "@/components/component/home/types"

export const discoverItems: SidebarItem[] = [
  { icon: Home, label: "Trang chủ", active: true },
  { icon: Flame, label: "Bài đăng hot" },
  { icon: Compass, label: "Mới nhất" },
  { icon: Search, label: "Tìm kiếm" },
]

export const categoryItems: SidebarItem[] = [
  { icon: Smartphone, label: "Điện thoại" },
  { icon: Laptop, label: "Laptop / PC" },
  { icon: ImageIcon, label: "Máy ảnh" },
  { icon: Headphones, label: "Âm thanh" },
  { icon: Shield, label: "Đồng hồ thông minh" },
  { icon: Tv, label: "Màn hình / TV" },
  { icon: Gamepad2, label: "Gaming / Console" },
  { icon: Monitor, label: "Linh kiện" },
]

export const mineItems: SidebarItem[] = [
  { icon: Plus, label: "Đăng bài mới", badge: "Mới" },
  { icon: Bookmark, label: "Bài đăng của tôi" },
  { icon: Bell, label: "Thông báo", badge: "2" },
  { icon: MessageCircle, label: "Tin nhắn", badge: "5" },
]

export const helpItems: SidebarItem[] = [
  { icon: Search, label: "Hướng dẫn mua / bán" },
  { icon: Shield, label: "Chính sách & An toàn" },
  { icon: Bell, label: "Phản hồi & Báo lỗi" },
]
