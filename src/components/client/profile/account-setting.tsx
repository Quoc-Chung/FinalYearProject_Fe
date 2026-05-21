import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Save, Trash2, User, KeyRound, Bell, Lock, Mail, Shield, Smartphone } from "lucide-react"
import { toast } from "sonner"

interface ProfileData {
  displayName: string
  username: string
  phone: string
  email: string
  avatarUrl: string
  bio: string
}

interface SecurityData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
  twoFactorEnabled: boolean
}

interface NotificationData {
  byEmail: boolean
  byBrowser: boolean
  newMessage: boolean
  postApproved: boolean
  priceDrop: boolean
}

interface PrivacyData {
  showPhone: boolean
  showLastActive: boolean
  allowSearchByPhone: boolean
}

export function useAccountSettings() {
  const [profile] = useState<ProfileData>({
    displayName: "Trần Nguyễn",
    username: "trannguyen_tech",
    phone: "0909 123 456",
    email: "trannguyen.techmaster@gmail.com",
    avatarUrl: "https://i.pravatar.cc/120?img=15",
    bio: "Mình chuyên mua bán thiết bị công nghệ cũ uy tín, hỗ trợ test kỹ trước khi giao dịch.",
  })

  const [security, setSecurity] = useState<SecurityData>({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    twoFactorEnabled: true,
  })

  const [notify, setNotify] = useState<NotificationData>({
    byEmail: true,
    byBrowser: true,
    newMessage: true,
    postApproved: true,
    priceDrop: false,
  })

  const [privacy, setPrivacy] = useState<PrivacyData>({
    showPhone: false,
    showLastActive: true,
    allowSearchByPhone: false,
  })

  const [savedMessage, setSavedMessage] = useState("")

  const handleSave = () => {
    setSavedMessage("Đã lưu cài đặt tài khoản (demo local).")
    toast.success("Lưu cài đặt thành công!", { position: "top-right" })
  }

  return {
    profile,
    security,
    setSecurity,
    notify,
    setNotify,
    privacy,
    setPrivacy,
    savedMessage,
    handleSave,
  }
}

export function SettingsHeader() {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-linear-to-br from-zinc-900/95 to-zinc-950 p-5">
      <p className="text-xs uppercase tracking-[0.12em] text-zinc-500">Thiết lập tài khoản</p>
      <h1 className="mt-1 text-2xl font-semibold text-zinc-50">Cài đặt tài khoản</h1>
      <p className="mt-1 text-sm text-zinc-400">
        Quản lý thông tin cá nhân, bảo mật đăng nhập, thông báo và quyền riêng tư của bạn.
      </p>
    </div>
  )
}

export function PersonalInfoSection({ profile }: { profile: ProfileData }) {
  return (
    <Card className="border-zinc-800 bg-zinc-900/70 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-zinc-100">
          <User className="size-4 text-zinc-400" />
          Thông tin cá nhân
        </CardTitle>
        <CardDescription className="text-zinc-500">
          Phần này chỉ hiển thị thông tin hiện tại, không cho phép chỉnh sửa trực tiếp.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="md:col-span-2 rounded-xl border border-zinc-800 bg-zinc-950/70 p-3">
          <p className="mb-2 text-xs font-medium text-zinc-400">Ảnh đại diện</p>
          <div className="flex items-center gap-3">
          <Avatar className="size-9 border border-zinc-700">
                    <AvatarImage src={profile.avatarUrl || `https://i.pravatar.cc/90?img=${Math.floor(Math.random() * 70)}`} alt={profile.displayName || "User"} />
                    <AvatarFallback>{profile.displayName?.slice(0, 2).toUpperCase() || "TC"}</AvatarFallback>
                  </Avatar>
            <div>
              <p className="text-sm font-semibold text-zinc-100">{profile.displayName}</p>
              <p className="text-xs text-zinc-500">@{profile.username}</p>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-400">Tên hiển thị</p>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2.5 text-sm text-zinc-100">{profile.displayName}</div>
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-400">Username</p>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2.5 text-sm text-zinc-100">@{profile.username}</div>
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-400">Số điện thoại</p>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2.5 text-sm text-zinc-100">{profile.phone}</div>
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-400">Email</p>
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2.5 text-sm text-zinc-100">{profile.email}</div>
        </div>
        <div className="md:col-span-2 space-y-1.5">
          <p className="text-xs font-medium text-zinc-400">Giới thiệu</p>
          <div className="min-h-20 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2.5 text-sm text-zinc-100 leading-relaxed">{profile.bio}</div>
        </div>
      </CardContent>
    </Card>
  )
}

export function SecuritySection({ security, setSecurity }: { security: SecurityData; setSecurity: React.Dispatch<React.SetStateAction<SecurityData>> }) {
  return (
    <Card className="border-zinc-800 bg-zinc-900/70 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-zinc-100">
          <KeyRound className="size-4 text-zinc-400" />
          Bảo mật đăng nhập
        </CardTitle>
        <CardDescription className="text-zinc-500">Đổi mật khẩu và tăng cường bảo mật tài khoản.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <label className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-400">Mật khẩu hiện tại</span>
          <Input
            type="password"
            value={security.currentPassword}
            onChange={(e) => setSecurity((prev) => ({ ...prev, currentPassword: e.target.value }))}
            className="h-10 border-zinc-700 bg-zinc-950 text-zinc-100"
          />
        </label>
        <div />
        <label className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-400">Mật khẩu mới</span>
          <Input
            type="password"
            value={security.newPassword}
            onChange={(e) => setSecurity((prev) => ({ ...prev, newPassword: e.target.value }))}
            className="h-10 border-zinc-700 bg-zinc-950 text-zinc-100"
          />
        </label>
        <label className="space-y-1.5">
          <span className="text-xs font-medium text-zinc-400">Nhập lại mật khẩu mới</span>
          <Input
            type="password"
            value={security.confirmPassword}
            onChange={(e) => setSecurity((prev) => ({ ...prev, confirmPassword: e.target.value }))}
            className="h-10 border-zinc-700 bg-zinc-950 text-zinc-100"
          />
        </label>
        <label className="md:col-span-2 flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-300">
          <Checkbox
            checked={security.twoFactorEnabled}
            onCheckedChange={(checked) => setSecurity((prev) => ({ ...prev, twoFactorEnabled: checked === true }))}
          />
          Bật xác thực 2 lớp (2FA) qua email
        </label>
      </CardContent>
    </Card>
  )
}

export function NotificationSection({ notify, setNotify }: { notify: NotificationData; setNotify: React.Dispatch<React.SetStateAction<NotificationData>> }) {
  return (
    <Card className="border-zinc-800 bg-zinc-900/70 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-zinc-100">
          <Bell className="size-4 text-zinc-400" />
          Cài đặt thông báo
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-2">
        <SettingCheck checked={notify.byEmail} onCheckedChange={(checked) => setNotify((prev) => ({ ...prev, byEmail: checked === true }))} label="Nhận thông báo qua email" icon={Mail} />
        <SettingCheck checked={notify.byBrowser} onCheckedChange={(checked) => setNotify((prev) => ({ ...prev, byBrowser: checked === true }))} label="Nhận thông báo trên trình duyệt" icon={Bell} />
        <SettingCheck checked={notify.newMessage} onCheckedChange={(checked) => setNotify((prev) => ({ ...prev, newMessage: checked === true }))} label="Thông báo khi có tin nhắn mới" icon={Smartphone} />
        <SettingCheck checked={notify.postApproved} onCheckedChange={(checked) => setNotify((prev) => ({ ...prev, postApproved: checked === true }))} label="Thông báo khi bài đăng được duyệt" icon={Shield} />
        <SettingCheck checked={notify.priceDrop} onCheckedChange={(checked) => setNotify((prev) => ({ ...prev, priceDrop: checked === true }))} label="Thông báo giảm giá từ bài đã lưu" icon={Bell} />
      </CardContent>
    </Card>
  )
}

export function PrivacySection({ privacy, setPrivacy }: { privacy: PrivacyData; setPrivacy: React.Dispatch<React.SetStateAction<PrivacyData>> }) {
  return (
    <Card className="border-zinc-800 bg-zinc-900/70 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-zinc-100">
          <Lock className="size-4 text-zinc-400" />
          Quyền riêng tư
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <SettingCheck checked={privacy.showPhone} onCheckedChange={(checked) => setPrivacy((prev) => ({ ...prev, showPhone: checked === true }))} label="Hiển thị số điện thoại công khai" icon={Smartphone} />
        <SettingCheck checked={privacy.showLastActive} onCheckedChange={(checked) => setPrivacy((prev) => ({ ...prev, showLastActive: checked === true }))} label="Hiển thị trạng thái hoạt động gần đây" icon={User} />
        <SettingCheck checked={privacy.allowSearchByPhone} onCheckedChange={(checked) => setPrivacy((prev) => ({ ...prev, allowSearchByPhone: checked === true }))} label="Cho phép tìm tài khoản bằng số điện thoại" icon={Lock} />
      </CardContent>
    </Card>
  )
}

export function ActionsSection({ savedMessage, onSave }: { savedMessage: string; onSave: () => void }) {
  return (
    <Card className="border-zinc-800 bg-zinc-900/70 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-100">Hành động</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button type="button" onClick={onSave} className="w-full bg-zinc-100 text-zinc-900 hover:bg-zinc-200">
          <Save className="mr-1 size-4" />
          Lưu cài đặt
        </Button>
        {savedMessage && (
          <p className="rounded-lg border border-zinc-700 bg-zinc-950/70 px-3 py-2 text-xs text-zinc-300">
            {savedMessage}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export function DangerZoneSection() {
  return (
    <Card className="border-rose-700/40 bg-rose-950/20 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-rose-300">
          <Trash2 className="size-4" />
          Vùng nguy hiểm
        </CardTitle>
        <CardDescription className="text-rose-200/70">
          Các thao tác dưới đây có thể không thể hoàn tác.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button type="button" variant="outline" className="w-full border-rose-600/60 bg-transparent text-rose-300 hover:bg-rose-500/10">
          Đăng xuất tất cả thiết bị
        </Button>
        <Button type="button" className="w-full bg-rose-600 text-white hover:bg-rose-500">
          Yêu cầu xóa tài khoản
        </Button>
      </CardContent>
    </Card>
  )
}

export function SettingCheck({
  checked,
  onCheckedChange,
  label,
  icon: Icon,
}: {
  checked: boolean
  onCheckedChange: (checked: boolean | "indeterminate") => void
  label: string
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-300">
      <Checkbox checked={checked} onCheckedChange={onCheckedChange} />
      <Icon className="size-4 text-zinc-500" />
      <span>{label}</span>
    </label>
  )
}
