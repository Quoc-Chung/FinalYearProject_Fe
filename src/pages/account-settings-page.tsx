
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import { useAccountSettings, SettingsHeader, PersonalInfoSection, NotificationSection, DangerZoneSection, ThemeSection } from "@/components/client/profile/account-setting"
import { Skeleton } from "@/components/ui/skeleton"

export function AccountSettingsPage() {
  const {
    user,
    isLoading,
    isSavingProfile,
    isSavingNotifications,
    notify,
    setNotify,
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
  } = useAccountSettings()

  if (isLoading) {
    return (
      <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
        <LeftSidebar />
        <section className="min-w-0 flex-1 space-y-4">
          <Skeleton className="h-32 w-full rounded-2xl bg-zinc-900" />
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
            <div className="space-y-4">
              <Skeleton className="h-64 w-full rounded-xl bg-zinc-900" />
              <Skeleton className="h-80 w-full rounded-xl bg-zinc-900" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-40 w-full rounded-xl bg-zinc-900" />
              <Skeleton className="h-32 w-full rounded-xl bg-zinc-900" />
              <Skeleton className="h-40 w-full rounded-xl bg-zinc-900" />
            </div>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar />

      <section className="min-w-0 flex-1 space-y-4">
        <SettingsHeader />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
          <div className="space-y-4">
            <PersonalInfoSection
              user={user}
              profileForm={profileForm}
              setProfileForm={setProfileForm}
              hasUnsavedChanges={hasUnsavedChanges}
              openSaveDialog={openSaveDialog}
              handleCancelChanges={handleCancelChanges}
              isSaving={isSavingProfile}
              saveDialogOpen={saveDialogOpen}
              setSaveDialogOpen={setSaveDialogOpen}
              handleSaveProfile={handleSaveProfile}
            />
           
          </div>
          <aside className="space-y-4">
          <ThemeSection />
          <NotificationSection
              notify={notify}
              setNotify={setNotify}
              isSaving={isSavingNotifications}
              onSave={handleSaveNotifications}
            />
          </aside>
        </div>
      </section>
    </main>
  )
}
