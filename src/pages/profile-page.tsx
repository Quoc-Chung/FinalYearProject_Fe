import { useEffect, useMemo, useState } from "react"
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
  type ProfilePost,
} from "@/components/client/profile/profile-page"
import { Skeleton } from "@/components/ui/skeleton"
import postAPI, { type Post as ApiPost } from "@/api/post/postAPI"

export function ProfilePage() {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const { defaultAddress, isLoading: addressLoading } = useAppSelector((state) => state.address)
  const [profilePosts, setProfilePosts] = useState<ProfilePost[]>([])
  const [postsLoading, setPostsLoading] = useState(true)

  useEffect(() => {
    if (user?.userId) {
      dispatch(fetchUserAddresses(user.userId))
    }
  }, [dispatch, user?.userId])

  useEffect(() => {
    const fetchMyPosts = async () => {
      try {
        setPostsLoading(true)
        const response = await postAPI.getMyPosts()
        console.log("getMyPosts response:", JSON.stringify(response, null, 2))
        // Thử cấu trúc [[posts]] trước, fallback sang [posts]
        const raw = response.data as unknown as ApiPost[][]
        const postsArr = Array.isArray(raw[0]) ? raw[0] : (Array.isArray(raw) ? raw : [])
        const mapped: ProfilePost[] = postsArr.map((p) => ({
          postId: p.postId,
          title: p.title,
          categoryName: p.category?.name ?? "Không rõ",
          brandName: p.brand?.name,
          price: p.price,
          originalPrice: p.originalPrice,
          conditionGrade: p.conditionGrade,
          status: p.status as ProfilePost["status"],
          createdAt: p.approvedAt ?? p.createdAt ?? "",
          address: {
            province: p.address?.city ?? "Không rõ",
            district: p.address?.district ?? "",
            ward: p.address?.fullAddress?.split(",")[0] ?? "",
          },
          images: (p.images || []).map((img) => ({
            imageId: img.imageId,
            mediaType: img.mediaType as "IMAGE" | "VIDEO",
            objectKey: img.publicUrl,
            fileName: "",
            sortOrder: img.sortOrder,
          })),
        }))
        setProfilePosts(mapped)
      } catch (error) {
        console.error("Failed to fetch profile posts:", error)
      } finally {
        setPostsLoading(false)
      }
    }
    fetchMyPosts()
  }, [])

  const displayPosts = profilePosts.length > 0 ? profilePosts : mockPosts

  const discoverItemsFlat = useMemo(
    () => discoverItems.map((item) => ({ ...item, active: false })),
    []
  )
  const mineItemsProfile = useMemo(
    () => mineItems.map((item) => ({ ...item, active: item.label === "Bài đăng của tôi" })),
    []
  )

  const summary = useMemo(() => {
    const approved = displayPosts.filter((post) => post.status === "APPROVED").length
    const pending = displayPosts.filter((post) => post.status === "PENDING").length
    const sold = displayPosts.filter((post) => post.status === "SOLD").length
    const totalValue = displayPosts.reduce((sum, post) => sum + post.price, 0)
    return { approved, pending, sold, totalValue }
  }, [displayPosts])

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
            <PostsListSection posts={displayPosts} postsLoading={postsLoading} />
          </div>

          <aside className="space-y-4">
            <AddressSection profileAddress={profileAddress} isLoading={addressLoading} />
            <MediaSection posts={displayPosts} />
            <SystemUpdateSection currentUser={currentUser} />
          </aside>
        </div>
      </section>
    </main>
  )
}
