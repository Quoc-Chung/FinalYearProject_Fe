import { ArrowLeft, Bug } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { HelpSupportShell } from "@/components/client/home/help-support-shell"
import { Button } from "@/components/ui/button"
import {
  ComplaintForm,
  AdminChat,
  HelpNavigationCards,
} from "@/components/client/help"

type ChatMessage = {
  id: number
  sender: "me" | "admin"
  content: string
  time: string
}

export function HelpFeedbackPage() {
  const navigate = useNavigate()
  const [complaintForm, setComplaintForm] = useState({
    fullName: "",
    email: "",
    subject: "",
    orderCode: "",
    detail: "",
  })
  const [complaintStatus, setComplaintStatus] = useState("")
  const [chatInput, setChatInput] = useState("")
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: "admin",
      content: "Xin chào, mình là admin hỗ trợ. Bạn cần hỗ trợ vấn đề gì?",
      time: "09:15",
    },
  ])

  const updateComplaintField = (field: string, value: string) => {
    setComplaintForm((prev) => ({ ...prev, [field]: value }))
    setComplaintStatus("")
  }

  const handleComplaintSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const subject = complaintForm.subject.trim()
    const detail = complaintForm.detail.trim()

    if (!subject || !detail || !complaintForm.email.trim()) {
      setComplaintStatus("Vui lòng nhập email, tiêu đề và nội dung khiếu nại trước khi gửi.")
      return
    }

    const emailBody = [
      `Họ tên: ${complaintForm.fullName || "Chưa cung cấp"}`,
      `Email liên hệ: ${complaintForm.email}`,
      `Mã đơn/bài đăng: ${complaintForm.orderCode || "Không có"}`,
      "",
      "Nội dung khiếu nại:",
      detail,
    ].join("\n")

    const mailtoLink = `mailto:admin@techmaster.vn?subject=${encodeURIComponent(
      `[KHIẾU NẠI] ${subject}`,
    )}&body=${encodeURIComponent(emailBody)}`
    window.location.href = mailtoLink
    setComplaintStatus("Đã mở email để gửi khiếu nại tới admin.")
  }

  const handleSendChat = () => {
    const content = chatInput.trim()
    if (!content) return

    const now = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    setChatMessages((prev) => [...prev, { id: Date.now(), sender: "me", content, time: now }])
    setChatInput("")

    setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "admin",
          content:
            "Admin đã nhận tin nhắn của bạn. Vui lòng chờ trong giây lát, đội ngũ sẽ kiểm tra và phản hồi chi tiết.",
          time: replyTime,
        },
      ])
    }, 700)
  }

  return (
    <HelpSupportShell activeHelpLabel="Phản hồi & Báo lỗi">
      <div className="mx-auto max-w-[920px] space-y-6 pb-8">
        <Button
          variant="ghost"
          className="-ml-2 rounded-full text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-1 size-4" />
          Quay lại
        </Button>

        <div className="rounded-2xl border border-violet-500/25 bg-linear-to-br from-violet-500/15 via-zinc-900 to-zinc-950 p-6">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
            <Bug className="size-3.5" />
            Phản hồi
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">Phản hồi & báo lỗi</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Gửi khiếu nại qua email admin hoặc nhắn tin trực tiếp để được hỗ trợ nhanh. Các hướng dẫn liên quan nằm ở cuối trang.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.08fr_0.92fr]">
          <ComplaintForm
            formData={complaintForm}
            onFieldChange={updateComplaintField}
            onSubmit={handleComplaintSubmit}
            statusMessage={complaintStatus}
          />
          <AdminChat
            messages={chatMessages}
            inputValue={chatInput}
            onInputChange={setChatInput}
            onSend={handleSendChat}
          />
        </div>

        <HelpNavigationCards onNavigate={(path) => navigate(path)} />
      </div>
    </HelpSupportShell>
  )
}
