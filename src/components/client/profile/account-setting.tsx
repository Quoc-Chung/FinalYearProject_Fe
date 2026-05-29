import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Save, Trash2, Bell, Mail, Shield, Smartphone, LogOut, User, AlertTriangle, Moon, Sun, Monitor, Check as CheckIcon } from "lucide-react"
import { toast } from "sonner"
import { useAppSelector, useAppDispatch } from "@/store"
import { updateUser } from "@/store/slices/authSlice"
import type { User as UserType } from "@/types/auth"
import { updateUserApi } from "@/api/user/userAPI"
import {
  getNotificationSettings,
  updateMultipleNotificationSettings,
  type NotificationSettingsResponse,
} from "@/api/notification/notificationAPI"
import { logoutApi } from "@/api/auth/authAPI"
import { useLogout } from "@/hooks/useLogout"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

interface NotificationData {
  newMessage: boolean
  postApproved: boolean
  postRejected: boolean
  postCommented: boolean
  postReacted: boolean
  commentReacted: boolean
  userFollowed: boolean
}

interface PrivacyData {
  showPhone: boolean
  showLastActive: boolean
  allowSearchByPhone: boolean
}

interface ProfileFormData {
  fullName: string
  phone: string
  bio: string
}

export function useAccountSettings() {
  const { user } = useAppSelector((state) => state.auth)
  const dispatch = useAppDispatch()
  const handleLogout = useLogout()

  const [isLoading, setIsLoading] = useState(true)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isSavingNotifications, setIsSavingNotifications] = useState(false)

  const [profileForm, setProfileForm] = useState<ProfileFormData>({
    fullName: "",
    phone: "",
    bio: "",
  })
  const [originalProfileForm, setOriginalProfileForm] = useState<ProfileFormData>({
    fullName: "",
    phone: "",
    bio: "",
  })
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)

  const [notify, setNotify] = useState<NotificationData>({
    newMessage: true,
    postApproved: true,
    postRejected: true,
    postCommented: true,
    postReacted: true,
    commentReacted: true,
    userFollowed: true,
  })

  const [privacy, setPrivacy] = useState<PrivacyData>({
    showPhone: false,
    showLastActive: true,
    allowSearchByPhone: false,
  })

  const [savedMessage, setSavedMessage] = useState("")

  useEffect(() => {
    if (user) {
      const formData: ProfileFormData = {
        fullName: user.fullName || "",
        phone: user.phone || "",
        bio: user.bio || "",
      }
      setProfileForm(formData)
      setOriginalProfileForm(formData)
    }
  }, [user])

  useEffect(() => {
    if (user) {
      const isChanged =
        profileForm.fullName !== originalProfileForm.fullName ||
        profileForm.phone !== originalProfileForm.phone ||
        profileForm.bio !== originalProfileForm.bio
      setHasUnsavedChanges(isChanged)
    }
  }, [profileForm, originalProfileForm, user])

  // Fetch notification settings
  useEffect(() => {
    const fetchNotificationSettings = async () => {
      try {
        const settings = await getNotificationSettings()
        const settingMap: Record<string, boolean> = {}
        settings.forEach((s: NotificationSettingsResponse) => {
          settingMap[s.type] = s.enabled
        })

        setNotify({
          newMessage: settingMap["CHAT_MESSAGE"] ?? true,
          postApproved: settingMap["POST_APPROVED"] ?? true,
          postRejected: settingMap["POST_REJECTED"] ?? true,
          postCommented: settingMap["POST_COMMENTED"] ?? true,
          postReacted: settingMap["POST_REACTED"] ?? true,
          commentReacted: settingMap["COMMENT_REACTED"] ?? true,
          userFollowed: settingMap["USER_FOLLOWED"] ?? true,
        })
      } catch (err) {
        console.error("[AccountSettings] fetch notification settings error:", err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchNotificationSettings()
  }, [])

  const handleSaveProfile = async () => {
    setIsSavingProfile(true)
    try {
      const updatedUser = await updateUserApi({
        fullName: profileForm.fullName,
        phone: profileForm.phone || undefined,
        bio: profileForm.bio || undefined,
      })
      if (updatedUser.data) {
        dispatch(updateUser({
          fullName: profileForm.fullName,
          phone: profileForm.phone || undefined,
          bio: profileForm.bio || undefined,
        }))
      }
      setOriginalProfileForm(profileForm)
      setHasUnsavedChanges(false)
      setSaveDialogOpen(false)
      setSavedMessage("Đã lưu cài đặt tài khoản.")
      toast.success("Lưu cài đặt thành công!")
    } catch (err) {
      console.error("[AccountSettings] save profile error:", err)
      toast.error("Lưu cài đặt thất bại!")
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handleCancelChanges = () => {
    setProfileForm(originalProfileForm)
    setHasUnsavedChanges(false)
  }

  const openSaveDialog = () => {
    setSaveDialogOpen(true)
  }

  const handleSaveNotifications = async () => {
    setIsSavingNotifications(true)
    try {
      const settings = [
        { type: "CHAT_MESSAGE", enabled: notify.newMessage },
        { type: "POST_APPROVED", enabled: notify.postApproved },
        { type: "POST_REJECTED", enabled: notify.postRejected },
        { type: "POST_COMMENTED", enabled: notify.postCommented },
        { type: "POST_REACTED", enabled: notify.postReacted },
        { type: "COMMENT_REACTED", enabled: notify.commentReacted },
        { type: "USER_FOLLOWED", enabled: notify.userFollowed },
      ]
      await updateMultipleNotificationSettings(settings)
      toast.success("Lưu cài đặt thông báo thành công!")
    } catch (err) {
      console.error("[AccountSettings] save notifications error:", err)
      toast.error("Lưu cài đặt thông báo thất bại!")
    } finally {
      setIsSavingNotifications(false)
    }
  }

  const handleLogoutAllDevices = async () => {
    try {
      await logoutApi()
      handleLogout()
    } catch (err) {
      console.error("[AccountSettings] logout error:", err)
      handleLogout() // Still logout locally
    }
  }

  return {
    user,
    isLoading,
    isSavingProfile,
    isSavingNotifications,
    notify,
    setNotify,
    privacy,
    setPrivacy,
    savedMessage,
    profileForm,
    setProfileForm,
    hasUnsavedChanges,
    saveDialogOpen,
    setSaveDialogOpen,
    handleSaveProfile,
    handleCancelChanges,
    openSaveDialog,
    handleSaveNotifications,
    handleLogoutAllDevices,
  }
}

export function SettingsHeader() {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-linear-to-br dark:from-zinc-900/95 dark:to-zinc-950">
      <p className="text-xs uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-500">Thiết lập tài khoản</p>
      <h1 className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Cài đặt tài khoản</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Quản lý thông tin cá nhân, bảo mật đăng nhập, thông báo và quyền riêng tư của bạn.
      </p>
    </div>
  )
}

export function PersonalInfoSection({
  user,
  profileForm,
  setProfileForm,
  hasUnsavedChanges,
  openSaveDialog,
  handleCancelChanges,
  isSaving,
  saveDialogOpen,
  setSaveDialogOpen,
  handleSaveProfile,
}: {
  user: UserType | null
  profileForm: ProfileFormData
  setProfileForm: React.Dispatch<React.SetStateAction<ProfileFormData>>
  hasUnsavedChanges: boolean
  openSaveDialog: () => void
  handleCancelChanges: () => void
  isSaving?: boolean
  saveDialogOpen: boolean
  setSaveDialogOpen: React.Dispatch<React.SetStateAction<boolean>>
  handleSaveProfile: () => void
}) {
  return (
    <>
    <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-zinc-900 dark:text-zinc-100">
          <User className="size-4 text-zinc-500 dark:text-zinc-400" />
          Thông tin cá nhân
        </CardTitle>
        <CardDescription className="text-zinc-500 dark:text-zinc-500">
          Thông tin tài khoản của bạn.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="md:col-span-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950/70">
          <p className="mb-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">Ảnh đại diện</p>
          <div className="flex items-center gap-3">
            <Avatar className="size-9 border border-zinc-200 dark:border-zinc-700">
              <AvatarImage
                src={user?.avatarUrl || `https://i.pravatar.cc/90?img=${Math.floor(Math.random() * 70)}`}
                alt={user?.fullName || "User"}
              />
              <AvatarFallback className="bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">{user?.fullName?.slice(0, 2).toUpperCase() || "TC"}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{user?.fullName || "Người dùng"}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{user?.email || "Chưa có email"}</p>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Tên hiển thị</p>
          <Input
            value={profileForm.fullName}
            onChange={(e) => setProfileForm((prev) => ({ ...prev, fullName: e.target.value }))}
            placeholder="Nhập tên hiển thị"
            className="border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950/70 dark:text-zinc-100"
          />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Email</p>
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400">
            {user?.email || "—"}
          </div>
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Số điện thoại</p>
          <Input
            value={profileForm.phone}
            onChange={(e) => setProfileForm((prev) => ({ ...prev, phone: e.target.value }))}
            placeholder="Nhập số điện thoại"
            className="border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950/70 dark:text-zinc-100"
          />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Trạng thái</p>
          <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/50 dark:text-zinc-400">
            {user?.status || "ACTIVE"}
          </div>
        </div>
        <div className="md:col-span-2 space-y-1.5">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Giới thiệu</p>
          <Textarea
            value={profileForm.bio}
            onChange={(e) => setProfileForm((prev) => ({ ...prev, bio: e.target.value }))}
            placeholder="Nhập giới thiệu về bạn"
            className="min-h-20 border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 resize-none dark:border-zinc-700 dark:bg-zinc-950/70 dark:text-zinc-100"
          />
        </div>

        {hasUnsavedChanges && (
          <div className="md:col-span-2 flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancelChanges}
              disabled={isSaving}
              className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              Hủy
            </Button>
            <Button
              type="button"
              onClick={openSaveDialog}
              disabled={isSaving}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <Save className="mr-1 size-4" />
              {isSaving ? "Đang lưu..." : "Lưu"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>

    <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
      <DialogContent className="max-w-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-zinc-900 dark:text-zinc-100">
            <AlertTriangle className="size-5 text-amber-500" />
            Xác nhận lưu thay đổi
          </DialogTitle>
          <DialogDescription className="text-zinc-600 dark:text-zinc-400">
            Bạn có chắc chắn muốn lưu các thay đổi thông tin cá nhân?
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 space-y-2 dark:border-zinc-800 dark:bg-zinc-950/50">
          <div className="flex justify-between">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Tên hiển thị:</span>
            <span className="text-sm text-zinc-900 dark:text-zinc-100">{profileForm.fullName || "—"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Số điện thoại:</span>
            <span className="text-sm text-zinc-900 dark:text-zinc-100">{profileForm.phone || "—"}</span>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setSaveDialogOpen(false)}
            disabled={isSaving}
            className="border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Hủy
          </Button>
          <Button
            onClick={handleSaveProfile}
            disabled={isSaving}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            {isSaving ? "Đang lưu..." : "Xác nhận lưu"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  )
}

export enum NotificationType {
  CHAT_MESSAGE = "CHAT_MESSAGE",
  POST_APPROVED = "POST_APPROVED",
  POST_REJECTED = "POST_REJECTED",
  POST_COMMENTED = "POST_COMMENTED",
  POST_REACTED = "POST_REACTED",
  COMMENT_REACTED = "COMMENT_REACTED",
  USER_FOLLOWED = "USER_FOLLOWED",
}

const notificationSettings = [
  {
    type: NotificationType.CHAT_MESSAGE,
    label: "Thông báo khi có tin nhắn mới",
    icon: Smartphone,
    key: "newMessage" as keyof NotificationData,
  },
  {
    type: NotificationType.POST_APPROVED,
    label: "Thông báo khi bài đăng được duyệt",
    icon: Shield,
    key: "postApproved" as keyof NotificationData,
  },
  {
    type: NotificationType.POST_REJECTED,
    label: "Thông báo khi bài đăng bị từ chối",
    icon: Shield,
    key: "postRejected" as keyof NotificationData,
  },
  {
    type: NotificationType.POST_COMMENTED,
    label: "Thông báo khi có bình luận mới",
    icon: Bell,
    key: "postCommented" as keyof NotificationData,
  },
  {
    type: NotificationType.POST_REACTED,
    label: "Thông báo khi có lượt thích bài viết",
    icon: Bell,
    key: "postReacted" as keyof NotificationData,
  },
  {
    type: NotificationType.COMMENT_REACTED,
    label: "Thông báo khi bình luận được thích",
    icon: Bell,
    key: "commentReacted" as keyof NotificationData,
  },
  {
    type: NotificationType.USER_FOLLOWED,
    label: "Thông báo khi có người theo dõi",
    icon: Mail,
    key: "userFollowed" as keyof NotificationData,
  },
]

export function NotificationSection({
  notify,
  setNotify,
  isSaving,
  onSave,
}: {
  notify: NotificationData
  setNotify: React.Dispatch<React.SetStateAction<NotificationData>>
  isSaving?: boolean
  onSave?: () => void
}) {
  return (
    <Card className="border border-zinc-200 bg-white py-4 text-zinc-900 ring-0 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-zinc-900 dark:text-zinc-100">
          <Bell className="size-4 text-zinc-500 dark:text-zinc-400" />
          Cài đặt thông báo
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-2">
        {notificationSettings.map((item) => (
          <SettingCheck
            key={item.type}
            checked={notify[item.key] ?? true}
            onCheckedChange={(checked) => {
              setNotify((prev) => ({ ...prev, [item.key]: checked === true }))
            }}
            label={item.label}
            icon={item.icon}
          />
        ))}
        <Button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="mt-2 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <Save className="mr-1 size-4" />
          {isSaving ? "Đang lưu..." : "Lưu thông báo"}
        </Button>
      </CardContent>
    </Card>
  )
}


export function DangerZoneSection({
  onLogoutAll,
}: {
  onLogoutAll: () => void
}) {
  return (
    <Card className="border border-rose-200 bg-white py-4 text-zinc-900 ring-0 dark:border-rose-700/40 dark:bg-rose-950/20 dark:text-zinc-100">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-rose-600 dark:text-rose-300">
          <Trash2 className="size-4" />
          Vùng nguy hiểm
        </CardTitle>
        <CardDescription className="text-zinc-500 dark:text-rose-200/70">
          Các thao tác dưới đây có thể không thể hoàn tác.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button
          type="button"
          variant="outline"
          onClick={onLogoutAll}
          className="w-full border-rose-300 text-rose-600 hover:bg-rose-50 dark:border-rose-600/60 dark:text-rose-300 dark:hover:bg-rose-500/10"
        >
          <LogOut className="mr-1 size-4" />
          Đăng xuất tất cả thiết bị
        </Button>
        <Button
          type="button"
          className="w-full bg-rose-600 text-white hover:bg-rose-500"
        >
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
    <label className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-300">
      <Checkbox checked={checked} onCheckedChange={onCheckedChange} />
      <Icon className="size-4 text-zinc-500 dark:text-zinc-400" />
      <span>{label}</span>
    </label>
  )
}

export function ThemeSection() {
  const { theme, setTheme } = useTheme();

  const themeOptions = [
    {
      value: "dark",
      label: "Tối",
      icon: Moon,
      description: "Giao diện màu đen",
    },
    {
      value: "light",
      label: "Sáng",
      icon: Sun,
      description: "Giao diện màu trắng",
    },
    {
      value: "system",
      label: "Hệ thống",
      icon: Monitor,
      description: "Theo cài đặt thiết bị",
    },
  ];

  const isDark = theme === "dark";
  const isLight = theme === "light";
  const isSystem = theme === "system";

  return (
    <Card className="border-zinc-200 bg-white py-4 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-zinc-900 dark:text-zinc-100">
          <Moon className="size-4 text-zinc-500 dark:text-zinc-400" />
          Giao diện
        </CardTitle>
        <CardDescription className="text-zinc-500 dark:text-zinc-500">
          Chọn giao diện hiển thị cho ứng dụng.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {themeOptions.map((option) => {
            const isSelected = (isDark && option.value === "dark") ||
              (isLight && option.value === "light") ||
              (isSystem && option.value === "system");

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                className={cn(
                  "relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all",
                  isSelected
                    ? "border-emerald-500 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-500/10"
                    : "border-zinc-200 bg-zinc-50 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-950/50 dark:hover:border-zinc-600"
                )}
              >
                <div
                  className={cn(
                    "flex size-12 items-center justify-center rounded-xl",
                    isSelected
                      ? "bg-emerald-100 dark:bg-emerald-500/20"
                      : "bg-zinc-200 dark:bg-zinc-800"
                  )}
                >
                  <option.icon
                    className={cn(
                      "size-6",
                      isSelected
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-zinc-500 dark:text-zinc-400"
                    )}
                  />
                </div>
                <div className="text-center">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      isSelected
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-zinc-700 dark:text-zinc-200"
                    )}
                  >
                    {option.label}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-500">
                    {option.description}
                  </p>
                </div>
                {isSelected && (
                  <div className="absolute right-2 top-2">
                    <div className="flex size-5 items-center justify-center rounded-full bg-emerald-500">
                      <CheckIcon className="size-3 text-white" />
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
