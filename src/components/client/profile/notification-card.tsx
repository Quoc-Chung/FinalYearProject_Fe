import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bell, Mail, Shield, Smartphone } from "lucide-react"
import { SettingCheck } from "./setting-check"

interface NotificationData {
  byEmail: boolean
  byBrowser: boolean
  newMessage: boolean
  postApproved: boolean
  priceDrop: boolean
}

interface NotificationCardProps {
  notify: NotificationData
  setNotify: React.Dispatch<React.SetStateAction<NotificationData>>
}

export function NotificationCard({ notify, setNotify }: NotificationCardProps) {
  return (
    <Card className="border-zinc-800 bg-zinc-900/70 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-zinc-100">
          <Bell className="size-4 text-zinc-400" />
          Cài đặt thông báo
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-2">
        <SettingCheck
          checked={notify.byEmail}
          onCheckedChange={(checked) => setNotify((prev) => ({ ...prev, byEmail: checked === true }))}
          label="Nhận thông báo qua email"
          icon={Mail}
        />
        <SettingCheck
          checked={notify.byBrowser}
          onCheckedChange={(checked) => setNotify((prev) => ({ ...prev, byBrowser: checked === true }))}
          label="Nhận thông báo trên trình duyệt"
          icon={Bell}
        />
        <SettingCheck
          checked={notify.newMessage}
          onCheckedChange={(checked) => setNotify((prev) => ({ ...prev, newMessage: checked === true }))}
          label="Thông báo khi có tin nhắn mới"
          icon={Smartphone}
        />
        <SettingCheck
          checked={notify.postApproved}
          onCheckedChange={(checked) => setNotify((prev) => ({ ...prev, postApproved: checked === true }))}
          label="Thông báo khi bài đăng được duyệt"
          icon={Shield}
        />
        <SettingCheck
          checked={notify.priceDrop}
          onCheckedChange={(checked) => setNotify((prev) => ({ ...prev, priceDrop: checked === true }))}
          label="Thông báo giảm giá từ bài đã lưu"
          icon={Bell}
        />
      </CardContent>
    </Card>
  )
}
