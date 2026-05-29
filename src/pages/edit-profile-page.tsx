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
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar
      />

      <section className="min-w-0 flex-1">
      <InfoUserEditHeader />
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
                className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                {props.isLoading ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </div>
          </main>
        
          <aside className="space-y-4 mt-4">
            {/* Profile completion progress */}
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
              <h3 className="text-sm font-medium text-zinc-900 mb-3 dark:text-zinc-200">Hoàn thiện hồ sơ</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500 dark:text-zinc-400">Tiến độ</span>
                  <span className="text-emerald-600 font-medium dark:text-emerald-400">75%</span>
                </div>
                <div className="h-1.5 bg-zinc-200 rounded-full overflow-hidden dark:bg-zinc-800">
                  <div className="h-full w-[75%] bg-linear-to-r from-emerald-600 to-emerald-400 rounded-full" />
                </div>
                <p className="text-[11px] text-zinc-500 mt-2 dark:text-zinc-400">Thêm ảnh đại diện để hoàn thiện hồ sơ</p>
              </div>
            </div>

            {/* Tips card */}
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
              <h3 className="text-sm font-medium text-zinc-900 mb-3 flex items-center gap-2 dark:text-zinc-200">
                <span className="text-amber-500 dark:text-amber-400">💡</span>
                Mẹo hữu ích
              </h3>
              <ul className="space-y-2.5 text-xs text-zinc-600 dark:text-zinc-400">
                <li className="flex items-start gap-2">
                  Sử dụng ảnh thật để tăng độ tin cậy
                </li>
                <li className="flex items-start gap-2">
                  Thêm mô tả chi tiết về bản thân
                </li>
                <li className="flex items-start gap-2">
                  Cập nhật địa chỉ chính xác
                </li>
              </ul>
            </div>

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
