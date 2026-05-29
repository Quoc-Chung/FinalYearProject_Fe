import { Mail, Send } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface ComplaintFormProps {
  formData: {
    fullName: string
    email: string
    subject: string
    orderCode: string
    detail: string
  }
  onFieldChange: (field: string, value: string) => void
  onSubmit: (e: React.FormEvent) => void
  statusMessage?: string
}

export function ComplaintForm({ formData, onFieldChange, onSubmit, statusMessage }: ComplaintFormProps) {
  return (
    <Card className="border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/80">
      <CardContent className="space-y-4 p-5">
        <div className="flex items-center gap-2 text-zinc-900 dark:text-zinc-200">
          <Mail className="size-4 text-violet-500 dark:text-violet-300" />
          <h2 className="text-base font-semibold">Gửi khiếu nại qua email admin</h2>
        </div>
        <form className="space-y-3" onSubmit={onSubmit}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field title="Họ tên">
              <Input
                value={formData.fullName}
                onChange={(e) => onFieldChange("fullName", e.target.value)}
                placeholder="Nguyễn Văn A"
                className="h-10 border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </Field>
            <Field title="Email liên hệ *">
              <Input
                value={formData.email}
                onChange={(e) => onFieldChange("email", e.target.value)}
                placeholder="you@example.com"
                className="h-10 border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </Field>
            <Field title="Tiêu đề khiếu nại *">
              <Input
                value={formData.subject}
                onChange={(e) => onFieldChange("subject", e.target.value)}
                placeholder="Ví dụ: Bị khóa bài đăng không rõ lý do"
                className="h-10 border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </Field>
            <Field title="Mã đơn / mã bài (nếu có)">
              <Input
                value={formData.orderCode}
                onChange={(e) => onFieldChange("orderCode", e.target.value)}
                placeholder="POST-8921"
                className="h-10 border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </Field>
          </div>
          <Field title="Nội dung khiếu nại *">
            <Textarea
              value={formData.detail}
              onChange={(e) => onFieldChange("detail", e.target.value)}
              placeholder="Mô tả rõ vấn đề, thời gian xảy ra, bằng chứng liên quan..."
              className="min-h-32 resize-none border-zinc-300 bg-white text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </Field>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="submit" className="bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200">
              <Send className="mr-2 size-4" />
              Gửi khiếu nại email admin
            </Button>
            <p className="text-xs text-zinc-600 dark:text-zinc-500">Email đích: admin@techmaster.vn</p>
          </div>
          {statusMessage ? (
            <p className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950/70 dark:text-zinc-300">
              {statusMessage}
            </p>
          ) : null}
        </form>
      </CardContent>
    </Card>
  )
}

function Field({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <label className="space-y-1.5">
      <span className="text-xs font-medium text-zinc-400">{title}</span>
      {children}
    </label>
  )
}
