import {
  home, trend, timeline, search as searchImg,
  console, laptop, camera, megaphone, smartwatch, monitor, game, chip,
  application, bookmark, speechBubble,
  videoLesson, cyberSecurity, feedback
} from "@/assets/left-sidebar";
import type { SidebarItem } from "@/components/client/home/types";

export const discoverItems: SidebarItem[] = [
  { icon: home, label: "Trang chủ", active: true },
  { icon: trend, label: "Bài đăng hot" },
  { icon: timeline, label: "Mới nhất" },
  { icon: searchImg, label: "Tìm kiếm" },
];

export const categoryItems: SidebarItem[] = [
  { icon: application, label: "Điện thoại" },
  { icon: laptop, label: "Laptop / PC" },
  { icon: camera, label: "Máy ảnh" },
  { icon: megaphone, label: "Âm thanh" },
  { icon: smartwatch, label: "Đồng hồ thông minh" },
  { icon: monitor, label: "Màn hình / TV" },
  { icon: console, label: "Gaming / Console" },
  { icon: chip, label: "Linh kiện" },
];

export const mineItems: SidebarItem[] = [
  { icon: game, label: "Bài đăng của tôi" },
  { icon: bookmark, label: "Bài đã lưu" },
  { icon: speechBubble, label: "Tin nhắn" },
];

export const helpItems: SidebarItem[] = [
  { icon: videoLesson, label: "Hướng dẫn mua / bán" },
  { icon: cyberSecurity, label: "Chính sách & An toàn" },
  { icon: feedback, label: "Phản hồi & Báo lỗi" },
];
