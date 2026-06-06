import { useState } from "react"
import { useAppDispatch, useAppSelector } from "@/store"
import { changePassword } from "@/store/slices/authSlice"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react"

interface ChangePasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ChangePasswordDialog({ open, onOpenChange }: ChangePasswordDialogProps) {
  const dispatch = useAppDispatch()
  const { isLoading } = useAppSelector((state) => state.auth)

  const [step, setStep] = useState<"form" | "confirm">("form")
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [error, setError] = useState<string | null>(null)

  const resetForm = () => {
    setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" })
    setError(null)
    setStep("form")
  }

  const handleClose = (open: boolean) => {
    if (!open) {
      resetForm()
    }
    onOpenChange(open)
  }

  const validateForm = (): boolean => {
    if (!formData.currentPassword) {
      setError("Vui lòng nhập mật khẩu hiện tại")
      return false
    }
    if (!formData.newPassword) {
      setError("Vui lòng nhập mật khẩu mới")
      return false
    }
    if (formData.newPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự")
      return false
    }
    if (!formData.confirmPassword) {
      setError("Vui lòng xác nhận mật khẩu mới")
      return false
    }
    if (formData.newPassword !== formData.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp")
      return false
    }
    setError(null)
    return true
  }

  const handleContinue = () => {
    if (validateForm()) {
      setStep("confirm")
    }
  }

  const handleConfirm = async () => {
    try {
      const result = await dispatch(
        changePassword({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword,
        })
      ).unwrap()

      toast.success("Đổi mật khẩu thành công!", {
        description: "Mật khẩu của bạn đã được thay đổi.",
      })
      handleClose(false)
    } catch (err) {
      toast.error("Đổi mật khẩu thất bại", {
        description: (err as string) || "Vui lòng thử lại sau.",
      })
    }
  }

  const handleBack = () => {
    setStep("form")
  }

  if (step === "confirm") {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-amber-500" />
              Xác nhận đổi mật khẩu
            </DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn đổi mật khẩu không? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 rounded-lg border border-amber-500/20 bg-amber-50 p-4 dark:bg-amber-500/10">
            <p className="text-sm text-zinc-700 dark:text-zinc-300">
              Mật khẩu mới của bạn sẽ là:
            </p>
            <div className="flex items-center gap-2 rounded-lg bg-zinc-100 px-3 py-2 dark:bg-zinc-900/50">
              <Lock className="size-4 text-zinc-500" />
              <span className="font-mono text-sm text-zinc-800 dark:text-zinc-200">
                {"•".repeat(formData.newPassword.length)}
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2 -mx-4 -mb-4 mt-4 rounded-b-xl border-t border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <Button
              variant="outline"
              onClick={handleBack}
              className="border-zinc-300 bg-transparent text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              Quay lại
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={isLoading}
              className="bg-amber-600 hover:bg-amber-500 text-white"
            >
              {isLoading ? "Đang xử lý..." : "Xác nhận đổi mật khẩu"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="size-5 text-zinc-500 dark:text-zinc-400" />
            Đổi mật khẩu
          </DialogTitle>
          <DialogDescription>
            Nhập thông tin mật khẩu của bạn để tiếp tục.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Current Password */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Mật khẩu hiện tại
            </label>
            <div className="relative">
              <Input
                type={showCurrentPassword ? "text" : "password"}
                value={formData.currentPassword}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                placeholder="Nhập mật khẩu hiện tại"
                className="border-zinc-300 bg-white pr-10 dark:border-zinc-700 dark:bg-zinc-900"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                {showCurrentPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Mật khẩu mới
            </label>
            <div className="relative">
              <Input
                type={showNewPassword ? "text" : "password"}
                value={formData.newPassword}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, newPassword: e.target.value }))
                }
                placeholder="Nhập mật khẩu mới (ít nhất 6 ký tự)"
                className="border-zinc-300 bg-white pr-10 dark:border-zinc-700 dark:bg-zinc-900"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                {showNewPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Xác nhận mật khẩu mới
            </label>
            <div className="relative">
              <Input
                type={showConfirmPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                placeholder="Nhập lại mật khẩu mới"
                className="border-zinc-300 bg-white pr-10 dark:border-zinc-700 dark:bg-zinc-900"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                {showConfirmPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-sm text-rose-500 dark:text-rose-400">{error}</p>
          )}
        </div>

        <DialogFooter className="gap-2 -mx-4 -mb-4 mt-4 rounded-b-xl border-t border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <Button
            variant="outline"
            onClick={() => handleClose(false)}
            className="border-zinc-300 bg-transparent text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Huỷ
          </Button>
          <Button
            onClick={handleContinue}
            className="bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Tiếp tục
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
