import {
  CalendarClock,
  Clock3,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { User } from "@/types/auth"

interface AccountInfoCardProps {
  currentUser: User
}

export function AccountInfoCard({ currentUser }: AccountInfoCardProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base text-zinc-50">Thông tin tài khoản</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <InfoItem icon={Mail} label="Email" value={currentUser.email} />
        <InfoItem icon={Phone} label="Số điện thoại" value={currentUser.phone || "Chưa cập nhật"} />
        <InfoItem icon={UserRound} label="Mã người dùng" value={`#${currentUser.userId}`} />
        <InfoItem icon={ShieldCheck} label="Trạng thái" value={currentUser.status} />
        <InfoItem 
          icon={CalendarClock} 
          label="Ngày tạo" 
          value={currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleString("vi-VN") : "N/A"} 
        />
        <InfoItem 
          icon={Clock3} 
          label="Cập nhật lần cuối" 
          value={currentUser.updatedAt ? new Date(currentUser.updatedAt).toLocaleString("vi-VN") : "N/A"} 
        />
      </CardContent>
    </Card>
  )
}

export function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2.5">
      <p className="mb-1 flex items-center gap-1.5 text-xs text-zinc-500">
        <Icon className="size-3.5" />
        {label}
      </p>
      <p className="truncate text-sm text-zinc-100">{value}</p>
    </div>
  )
}
