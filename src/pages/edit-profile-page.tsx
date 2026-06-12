import { useMemo, useState } from "react";
import { LeftSidebar } from "@/components/layout/left-sidebar-client";
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data";
import {
  useEditProfile,
  AddressSection,
  ProfileFormSection,
  InfoUserEditHeader,
} from "@/components/client/profile/edit-profile";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ChangePasswordDialog } from "@/components/client/profile/change-password-dialog";

export function EditProfilePage() {
  const props = useEditProfile();
  const navigate = useNavigate();
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);

  const discoverItemsFlat = useMemo(
    () => discoverItems.map((item) => ({ ...item, active: false })),
    [],
  );
  const mineItemsFlat = useMemo(
    () =>
      mineItems.map((item) => ({
        ...item,
        active: item.label === "Bài đăng của tôi",
      })),
    [],
  );

  return (
    <>
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4">


      <section className="min-w-0 flex-1">
        <div className="grid grid-cols-[minmax(0,1fr)_240px] gap-1 items-start">   
       
          <main className="space-y-1">
            {/* Personal info with Avatar */}
            <ProfileFormSection
              fullName={props.fullName}
              phone={props.phone}
              bio={props.bio}
              email={props.email}
              avatarPreview={props.avatarPreview}
              avatarUrl={props.avatarUrl}
              onFullNameChange={props.onFullNameChange}
              onPhoneChange={props.onPhoneChange}
              onBioChange={props.onBioChange}
              onFileChange={props.onAvatarChange}
            />

            {/* Address */}
            <AddressSection
              addresses={props.addresses}
              selectedAddressId={props.selectedAddressId}
              showNewAddrForm={props.showNewAddrForm}
              isLoading={props.isLoadingAddresses}
              onSelectAddress={props.onSelectAddress}
              onToggleNewAddrForm={props.onToggleNewAddrForm}
              onAddAddress={props.onAddAddress}
              onCancelNewAddr={props.onCancelNewAddr}
            />

            {/* Actions */}
            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/profile")}
                className="rounded-xl border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400"
              >
                Huỷ
              </Button>
              <Button
                type="button"
                onClick={props.onSave}
                disabled={props.isLoading}
                 className="gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {props.isLoading ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </div>
          </main>
        
          <aside className="space-y-4 mt-4">

            {/* Quick actions */}
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
              <h3 className="text-sm font-medium text-zinc-900 mb-3 dark:text-zinc-200">Thao tác nhanh</h3>
              <div className="space-y-2">
                <button
                  onClick={() => navigate("/profile")}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                >
                  Xem hồ sơ công khai
                </button>
                <button
                  onClick={() => setShowPasswordDialog(true)}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                >
                  Đổi mật khẩu
                </button>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>

    <ChangePasswordDialog
      open={showPasswordDialog}
      onOpenChange={setShowPasswordDialog}
    />
    </>
  );
}
