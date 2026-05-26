import { useEffect, useMemo, useState } from "react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import type { User } from "@/types/auth"
import { useAppSelector, useAppDispatch } from "@/store"
import { fetchUserAddresses } from "@/store/slices/addressSlice"
import {
  ProfileOverviewSection,
  AccountInfoSection,
  PostsListSection,
  AddressSection,
  MediaSection,
  type ProfilePost,
} from "@/components/client/profile/profile-page"
import postAPI from "@/api/post/postAPI"
import { getUserMetadata, type UserMetadataResponse } from "@/api/user/userAPI"

export function ProfilePage() {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const { defaultAddress, isLoading: addressLoading } = useAppSelector((state) => state.address)
  const [profilePosts, setProfilePosts] = useState<ProfilePost[]>([])
  const [postsLoading, setPostsLoading] = useState(true)
  const [userMetadata, setUserMetadata] = useState<UserMetadataResponse | null>(null)

  useEffect(() => {
    if (user?.userId) {
      dispatch(fetchUserAddresses(user.userId))
    }
  }, [dispatch, user?.userId])

  const fetchMyPosts = async () => {
    try {
      setPostsLoading(true)
      const response = await postAPI.getMyPosts()
      const resData = response.data
      const postsArr = Array.isArray(resData) ? resData : []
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
          thumbnailUrl: img.thumbnailUrl,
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

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Fetch user metadata (trust score, followers, posts count)
        const metadataRes = await getUserMetadata()
        if (metadataRes.status.code === "200" && Array.isArray(metadataRes.data) && metadataRes.data.length > 0) {
          setUserMetadata(metadataRes.data[0] as UserMetadataResponse)
        }
      } catch (err) {
        console.error("[ProfilePage] fetch user metadata error:", err)
      }
    }
    fetchUserData()
  }, [])

  useEffect(() => {
    fetchMyPosts()
  }, [])

  const displayPosts = profilePosts.length > 0 ? profilePosts : []

  const handlePostsChange = () => {
    fetchMyPosts()
  }

  // Summary from user metadata + posts data
  const summary = useMemo(() => {
    const approved = displayPosts.filter((post: ProfilePost) => post.status === "APPROVED").length
    const pending = displayPosts.filter((post: ProfilePost) => post.status === "PENDING").length
    const totalValue = displayPosts.reduce((sum: number, post: ProfilePost) => sum + post.price, 0)
    return {
      approved,
      pending,
      followers: userMetadata?.countUserFollow ?? 0,
      rating: userMetadata?.ratingScore ?? 0,
      reviewCount: userMetadata?.reviewCount ?? 0,
      totalValue,
    }
  }, [displayPosts, userMetadata])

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
    roleNames: [],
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
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar
      />

      <section className="min-w-0 flex-1 space-y-4">
        <ProfileOverviewSection currentUser={currentUser} formValues={formValues} summary={summary} />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
          <div className="space-y-4">
            <AccountInfoSection currentUser={currentUser} />
            <PostsListSection posts={displayPosts} postsLoading={postsLoading} onPostsChange={handlePostsChange} />
          </div>

          <aside className="space-y-4">
            <AddressSection profileAddress={profileAddress} isLoading={addressLoading} />
            <MediaSection posts={displayPosts} />         
          </aside>
        </div>
      </section>
    </main>
  )
}
