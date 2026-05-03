import { useEffect, useMemo } from "react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import type { User } from "@/types/auth"
import { useAppSelector, useAppDispatch } from "@/store"
import { fetchUserAddresses } from "@/store/slices/addressSlice"
import {
  ProfileOverviewSection,
  AccountInfoSection,
  PostsListSection,
  AddressSection,
  MediaSection,
  SystemUpdateSection,
  mockPosts,
} from "@/components/client/profile/profile-page"

export function ProfilePage() {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const { defaultAddress, isLoading: addressLoading } = useAppSelector((state) => state.address)

  useEffect(() => {
    if (user?.userId) {
      dispatch(fetchUserAddresses(user.userId))
    }
  }, [dispatch, user?.userId])

  const discoverItemsFlat = useMemo(
    () => discoverItems.map((item) => ({ ...item, active: false })),
    []
  )
  const mineItemsProfile = useMemo(
    () => mineItems.map((item) => ({ ...item, active: item.label === "Bài đăng của tôi" })),
    []
  )

  const summary = useMemo(() => {
    const approved = mockPosts.filter((post) => post.status === "APPROVED").length
    const pending = mockPosts.filter((post) => post.status === "PENDING").length
    const sold = mockPosts.filter((post) => post.status === "SOLD").length
    const totalValue = mockPosts.reduce((sum, post) => sum + post.price, 0)
    return { approved, pending, sold, totalValue }
  }, [])

  const currentUser: User = user || {
    userId: 0,
    email: "Không có dữ liệu",
    fullName: "Khách",
    phone: null,
    bio: null,
    avatarUrl: null,
    status: "ACTIVE",
    trustScore: 0,
    isFirstLogin: true,
    addressLine: null,
    defaultAddressId: null,
    createdAt: "",
    updatedAt: "",
    deletedAt: null,
  }

  const formValues = {
    avatarUrl: user?.avatarUrl || "",
    fullName: user?.fullName || "",
  }

  const profileAddress = defaultAddress
    ? {
        addressId: defaultAddress.addressId,
        province: defaultAddress.province,
        district: defaultAddress.addressDetail,
        ward: defaultAddress.ward,
        addressLine: defaultAddress.addressLine,
        isDefault: defaultAddress.isDefault,
      }
    : null

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItemsFlat}
        categoryItems={categoryItems}
        mineItems={mineItemsProfile}
        helpItems={helpItems}
      />

      <section className="min-w-0 flex-1 space-y-4">
        <ProfileOverviewSection currentUser={currentUser} formValues={formValues} summary={summary} />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <AccountInfoSection currentUser={currentUser} />
            <PostsListSection posts={mockPosts} />
          </div>

          <aside className="space-y-4">
            <AddressSection profileAddress={profileAddress} isLoading={addressLoading} />
            <MediaSection posts={mockPosts} />
            <SystemUpdateSection currentUser={currentUser} />
          </aside>
        </div>
      </section>
    </main>
  )
}
