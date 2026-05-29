import { useEffect, useMemo, useState } from "react"
import { useParams } from "react-router-dom"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import { useAppSelector } from "@/store"
import {
  UserProfileOverviewSection,
  UserAccountInfoSection,
  UserPostsListSection,
  UserAddressSection,
  UserMediaSection,
  type ProfilePost,
} from "@/components/client/profile/profile-page"
import postAPI from "@/api/post/postAPI"
import { getUserMetadata, type UserMetadataResponse } from "@/api/user/userAPI"
import { Skeleton } from "@/components/ui/skeleton"
import type { User } from "@/types/auth"

export function UserPage() {
  const { userId } = useParams<{ userId: string }>()
  const currentUser = useAppSelector((state) => state.auth.user)
  const [userProfile, setUserProfile] = useState<User | null>(null)
  const [profilePosts, setProfilePosts] = useState<ProfilePost[]>([])
  const [postsLoading, setPostsLoading] = useState(true)
  const [userLoading, setUserLoading] = useState(true)
  const [userMetadata, setUserMetadata] = useState<UserMetadataResponse | null>(null)

  const fetchUserPosts = async (targetUserId: number) => {
    try {
      setPostsLoading(true)
      const response = await postAPI.getPostsByUser(targetUserId, { page: 0, size: 20 })
      const rawData = response.data as any
      const postsData = Array.isArray(rawData) ? rawData : (rawData?.content || [])
      const mapped: ProfilePost[] = postsData.map((p: any) => ({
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
        images: (p.images || []).map((img: any) => ({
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
      console.error("Failed to fetch user posts:", error)
    } finally {
      setPostsLoading(false)
    }
  }

  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return
      try {
        setUserLoading(true)
        const targetId = parseInt(userId, 10)

        // Fetch user metadata (trust score, followers, posts count)
        const metadataRes = await getUserMetadata()
        if (metadataRes.status.code === "200" && Array.isArray(metadataRes.data) && metadataRes.data.length > 0) {
          setUserMetadata(metadataRes.data[0] as UserMetadataResponse)
        }

        // Fetch user profile
        const userRes = await postAPI.getPostsByUser(targetId, { page: 0, size: 1 })
        const rawData = userRes.data as any
        const postsData = Array.isArray(rawData) ? rawData : (rawData?.content || [])
        if (postsData.length > 0) {
          const firstPost = postsData[0]
          setUserProfile({
            userId: targetId,
            email: firstPost.author?.email || "Không có dữ liệu",
            fullName: firstPost.author?.fullName || "Người dùng",
            phone: firstPost.author?.phone || null,
            bio: firstPost.author?.bio || null,
            avatarUrl: firstPost.author?.avatarUrl || null,
            status: firstPost.author?.status || "ACTIVE",
            trustScore: firstPost.author?.trustScore || 0,
            isFirstLogin: true,
            addressLine: null,
            defaultAddressId: null,
            createdAt: firstPost.author?.createdAt || "",
            updatedAt: firstPost.author?.updatedAt || "",
            deletedAt: null,
            roleNames: [],
          })
        }
      } catch (err) {
        console.error("[UserPage] fetch user data error:", err)
      } finally {
        setUserLoading(false)
      }
    }
    fetchUserData()
  }, [userId])

  useEffect(() => {
    if (userId) {
      fetchUserPosts(parseInt(userId, 10))
    }
  }, [userId])

  // Filter posts to show only APPROVED and SOLD status
  const displayPosts = useMemo(() => {
    return profilePosts.filter(
      (post) => post.status === "APPROVED" || post.status === "SOLD"
    )
  }, [profilePosts])

  const handlePostsChange = () => {
    if (userId) {
      fetchUserPosts(parseInt(userId, 10))
    }
  }

  // Summary from user metadata + posts data
  const summary = useMemo(() => {
    const approved = displayPosts.filter((post: ProfilePost) => post.status === "APPROVED").length
    const sold = displayPosts.filter((post: ProfilePost) => post.status === "SOLD").length
    return {
      approved,
      sold,
      followers: userMetadata?.countUserFollow ?? 0,
      rating: userMetadata?.ratingScore ?? 0,
      reviewCount: userMetadata?.reviewCount ?? 0,
    }
  }, [displayPosts, userMetadata])

  if (userLoading) {
    return (
      <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
        <LeftSidebar />
        <section className="min-w-0 flex-1 space-y-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/80">
            <div className="flex gap-4">
              <Skeleton className="size-16 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800" />
                <Skeleton className="h-8 w-48 bg-zinc-200 dark:bg-zinc-800" />
                <Skeleton className="h-4 w-64 bg-zinc-200 dark:bg-zinc-800" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
            <div className="space-y-4">
              <Skeleton className="h-40 w-full rounded-xl bg-zinc-200 dark:bg-zinc-900" />
              <Skeleton className="h-60 w-full rounded-xl bg-zinc-200 dark:bg-zinc-900" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-32 w-full rounded-xl bg-zinc-200 dark:bg-zinc-900" />
              <Skeleton className="h-48 w-full rounded-xl bg-zinc-200 dark:bg-zinc-900" />
            </div>
          </div>
        </section>
      </main>
    )
  }

  if (!userProfile) {
    return (
      <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
        <LeftSidebar />
        <section className="min-w-0 flex-1 space-y-4">
          <div className="flex items-center justify-center rounded-2xl border border-zinc-200 bg-zinc-50 py-20 dark:border-zinc-800 dark:bg-zinc-900/80">
            <p className="text-zinc-500 dark:text-zinc-400">Không tìm thấy người dùng</p>
          </div>
        </section>
      </main>
    )
  }

  const formValues = {
    avatarUrl: userProfile?.avatarUrl || "",
    fullName: userProfile?.fullName || "",
  }

  return (
    <main className="mx-auto flex w-full max-w-[1500px] gap-1 px-4 py-4">
      <LeftSidebar />

      <section className="min-w-0 flex-1 space-y-4">
        <UserProfileOverviewSection
          currentUser={userProfile}
          formValues={formValues}
          summary={summary}
        />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
          <div className="space-y-4">
            <UserAccountInfoSection currentUser={userProfile} />
            <UserPostsListSection
              posts={displayPosts}
              postsLoading={postsLoading}
              onPostsChange={handlePostsChange}
              showActions={false}
            />
          </div>

          <aside className="space-y-4">
            <UserAddressSection profileAddress={null} isLoading={false} />
            <UserMediaSection posts={displayPosts} />
          </aside>
        </div>
      </section>
    </main>
  )
}
