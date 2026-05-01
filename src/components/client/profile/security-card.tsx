import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { KeyRound } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Field } from "./field"

interface SecurityData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
  twoFactorEnabled: boolean
}

interface SecurityCardProps {
  security: SecurityData
  setSecurity: React.Dispatch<React.SetStateAction<SecurityData>>
}

export function SecurityCard({ security, setSecurity }: SecurityCardProps) {
  return (
    <Card className="border-zinc-800 bg-zinc-900/70 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base text-zinc-100">
          <KeyRound className="size-4 text-zinc-400" />
          Bảo mật đăng nhập
        </CardTitle>
        <CardDescription className="text-zinc-500">
          Đổi mật khẩu và tăng cường bảo mật tài khoản.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Field label="Mật khẩu hiện tại">
          <Input
            type="password"
            value={security.currentPassword}
            onChange={(e) => setSecurity((prev) => ({ ...prev, currentPassword: e.target.value }))}
            className="h-10 border-zinc-700 bg-zinc-950 text-zinc-100"
          />
        </Field>
        <div />
        <Field label="Mật khẩu mới">
          <Input
            type="password"
            value={security.newPassword}
            onChange={(e) => setSecurity((prev) => ({ ...prev, newPassword: e.target.value }))}
            className="h-10 border-zinc-700 bg-zinc-950 text-zinc-100"
          />
        </Field>
        <Field label="Nhập lại mật khẩu mới">
          <Input
            type="password"
            value={security.confirmPassword}
            onChange={(e) => setSecurity((prev) => ({ ...prev, confirmPassword: e.target.value }))}
            className="h-10 border-zinc-700 bg-zinc-950 text-zinc-100"
          />
        </Field>
        <label className="md:col-span-2 flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-300">
          <Checkbox
            checked={security.twoFactorEnabled}
            onCheckedChange={(checked) =>
              setSecurity((prev) => ({ ...prev, twoFactorEnabled: checked === true }))
            }
          />
          Bật xác thực 2 lớp (2FA) qua email
        </label>
      </CardContent>
    </Card>
  )
}
