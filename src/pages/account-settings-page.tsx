import { useState } from "react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import {
  ActionsCard,
  DangerZoneCard,
  NotificationCard,
  PersonalInfoCard,
  PrivacyCard,
  ProfileHeader,
  SecurityCard,
} from "@/components/client/profile/account-setting"


export function AccountSettingsPage() {
  const profile = {
    displayName: "Trần Nguyễn",
    username: "trannguyen_tech",
    phone: "0909 123 456",
    email: "trannguyen.techmaster@gmail.com",
    avatarUrl: "https://i.pravatar.cc/120?img=15",
    bio: "Mình chuyên mua bán thiết bị công nghệ cũ uy tín, hỗ trợ test kỹ trước khi giao dịch.",
  }
  const [security, setSecurity] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    twoFactorEnabled: true,
  })
  const [notify, setNotify] = useState({
    byEmail: true,
    byBrowser: true,
    newMessage: true,
    postApproved: true,
    priceDrop: false,
  })
  const [privacy, setPrivacy] = useState({
    showPhone: false,
    showLastActive: true,
    allowSearchByPhone: false,
  })
  const [savedMessage, setSavedMessage] = useState("")

  const discoverItemsFlat = discoverItems.map((item) => ({ ...item, active: false }))
  const mineItemsFlat = mineItems.map((item) => ({ ...item, active: false }))

  const handleSave = () => {
    setSavedMessage("Đã lưu cài đặt tài khoản (demo local).")
  }

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItemsFlat}
        categoryItems={categoryItems}
        mineItems={mineItemsFlat}
        helpItems={helpItems}
      />

      <section className="min-w-0 flex-1 space-y-4">
        <ProfileHeader />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <PersonalInfoCard profile={profile} />
            <SecurityCard security={security} setSecurity={setSecurity} />
            <NotificationCard notify={notify} setNotify={setNotify} />
          </div>

          <aside className="space-y-4">
            <PrivacyCard privacy={privacy} setPrivacy={setPrivacy} />
            <ActionsCard savedMessage={savedMessage} onSave={handleSave} />
            <DangerZoneCard />
          </aside>
        </div>
      </section>
    </main>
  )
}
