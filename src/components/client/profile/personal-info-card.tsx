import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User } from "lucide-react"
import { DisplayField } from "./display-field"

interface ProfileData {
  displayName: string
  username: string
  phone: string
  email: string
  avatarUrl: string
  bio: string
}

interface PersonalInfoCardProps {
  profile: ProfileData
}

export function PersonalInfoCard({ profile }: PersonalInfoCardProps) {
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
            <Avatar className="size-14 border border-zinc-700">
              <AvatarImage src={profile.avatarUrl} alt={profile.displayName} />
              <AvatarFallback>TN</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-semibold text-zinc-100">{profile.displayName}</p>
              <p className="text-xs text-zinc-500">@{profile.username}</p>
            </div>
          </div>
        </div>

        <DisplayField label="Tên hiển thị" value={profile.displayName} />
        <DisplayField label="Username" value={profile.username} />
        <DisplayField label="Số điện thoại" value={profile.phone} />
        <DisplayField label="Email" value={profile.email} />
        <div className="md:col-span-2">
          <DisplayField label="Giới thiệu" value={profile.bio} multiline />
        </div>
      </CardContent>
    </Card>
  )
}
