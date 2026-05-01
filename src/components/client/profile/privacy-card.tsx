import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Lock, Smartphone, User } from "lucide-react"
import { SettingCheck } from "./setting-check"

interface PrivacyData {
  showPhone: boolean
  showLastActive: boolean
  allowSearchByPhone: boolean
}

interface PrivacyCardProps {
  privacy: PrivacyData
  setPrivacy: React.Dispatch<React.SetStateAction<PrivacyData>>
}

export function PrivacyCard({ privacy, setPrivacy }: PrivacyCardProps) {
  return (
    <Card className="border-zinc-800 bg-zinc-900/70 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-zinc-100">
          <Lock className="size-4 text-zinc-400" />
          Quyền riêng tư
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <SettingCheck
          checked={privacy.showPhone}
          onCheckedChange={(checked) => setPrivacy((prev) => ({ ...prev, showPhone: checked === true }))}
          label="Hiển thị số điện thoại công khai"
          icon={Smartphone}
        />
        <SettingCheck
          checked={privacy.showLastActive}
          onCheckedChange={(checked) =>
            setPrivacy((prev) => ({ ...prev, showLastActive: checked === true }))
          }
          label="Hiển thị trạng thái hoạt động gần đây"
          icon={User}
        />
        <SettingCheck
          checked={privacy.allowSearchByPhone}
          onCheckedChange={(checked) =>
            setPrivacy((prev) => ({ ...prev, allowSearchByPhone: checked === true }))
          }
          label="Cho phép tìm tài khoản bằng số điện thoại"
          icon={Lock}
        />
      </CardContent>
    </Card>
  )
}
