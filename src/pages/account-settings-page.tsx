import { useMemo } from "react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import {
  useAccountSettings,
  SettingsHeader,
  PersonalInfoSection,
  SecuritySection,
  NotificationSection,
  PrivacySection,
  ActionsSection,
  DangerZoneSection,
} from "@/components/client/profile/account-setting"

export function AccountSettingsPage() {
  const {
    profile,
    security,
    setSecurity,
    notify,
    setNotify,
    privacy,
    setPrivacy,
    savedMessage,
    handleSave,
  } = useAccountSettings()

  const discoverItemsFlat = useMemo(
    () => discoverItems.map((item) => ({ ...item, active: false })),
    []
  )
  const mineItemsFlat = useMemo(
    () => mineItems.map((item) => ({ ...item, active: false })),
    []
  )

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItemsFlat}
        categoryItems={categoryItems}
        mineItems={mineItemsFlat}
        helpItems={helpItems}
      />

      <section className="min-w-0 flex-1 space-y-4">
        <SettingsHeader />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <PersonalInfoSection profile={profile} />
            <SecuritySection security={security} setSecurity={setSecurity} />
            <NotificationSection notify={notify} setNotify={setNotify} />
          </div>

          <aside className="space-y-4">
            <PrivacySection privacy={privacy} setPrivacy={setPrivacy} />
            <ActionsSection savedMessage={savedMessage} onSave={handleSave} />
            <DangerZoneSection />
          </aside>
        </div>
      </section>
    </main>
  )
}
