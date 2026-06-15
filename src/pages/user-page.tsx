import { useEffect, useMemo, useState } from "react"
import { useParams } from "react-router-dom"
import { useAppSelector } from "@/store"
import {
  UserProfileOverviewSection,
  UserAccountInfoSection,
  UserPostsListSection,
  UserAddressSection,
  UserMediaSection,
  type ProfilePost,
  type ProfileAddress,
} from "@/components/client/profile/profile-page"
import postAPI from "@/api/post/postAPI"
import { getUserMetadataById, type UserMetadataResponse } from "@/api/user/userAPI"
import { Skeleton } from "@/components/ui/skeleton"
import type { User } from "@/types/auth"
import { Star, MessageSquare, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import { getUserReviews, reviewUser, hasTransactionWithUser, type ReviewResponse } from "@/api/user-review/userReviewAPI"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getUserAddressesApi } from "@/api/address/addressAPI"
export function UserPage() {
  const { userId } = useParams<{ userId: string }>()
  const currentUser = useAppSelector((state) => state.auth.user)
  const [userProfile, setUserProfile] = useState<User | null>(null)
  const [profilePosts, setProfilePosts] = useState<ProfilePost[]>([])
  const [postsLoading, setPostsLoading] = useState(true)
  const [userLoading, setUserLoading] = useState(true)
  const [userMetadata, setUserMetadata] = useState<UserMetadataResponse | null>(null)

  // Review states
  const [reviews, setReviews] = useState<ReviewResponse[]>([])
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [hasTransaction, setHasTransaction] = useState(false)
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState("")
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [reviewsPage, setReviewsPage] = useState(1)
  const [hasMoreReviews, setHasMoreReviews] = useState(false)

  const isOwnProfile = currentUser?.userId === parseInt(userId || "0", 10)

  const [userAddress, setUserAddress] = useState<ProfileAddress | null>(null)
  const [addressLoading, setAddressLoading] = useState(false)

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
  const fetchUserAddress = async (targetId: number) => {
  setAddressLoading(true)
  try {
    const addressRes = await getUserAddressesApi(targetId)
    if (addressRes.status.code === "200" && Array.isArray(addressRes.data) && addressRes.data.length > 0) {
      const defaultAddr = addressRes.data.find(a => a.isDefault) ?? addressRes.data[0]
      setUserAddress({
        addressId: defaultAddr.addressId,
        province: defaultAddr.province,
        district: defaultAddr.addressDetail|| "",
        ward: defaultAddr.ward || "",
        addressLine: defaultAddr.addressLine || "",
        isDefault: defaultAddr.isDefault ?? true,
      })
    }
  } catch (err) {
    console.error("[UserPage] fetch address error:", err)
  } finally {
    setAddressLoading(false)
  }
}

  useEffect(() => {
    const fetchUserData = async () => {
      if (!userId) return
      try {
        setUserLoading(true)
        const targetId = parseInt(userId, 10)

        // Fetch user metadata (trust score, followers, posts count)
        const metadataRes = await getUserMetadataById(targetId)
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

        await fetchUserAddress(targetId)
      } catch (err) {
        console.error("[UserPage] fetch user data error:", err)
      } finally {
        setUserLoading(false)
      }
    }

    setAddressLoading(true)

    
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

  // Check if current user has transaction with viewed user
  const checkTransaction = async (targetUserId: number) => {
    if (!currentUser || currentUser.userId === targetUserId) return
    try {
      const result = await hasTransactionWithUser(targetUserId)
      setHasTransaction(result)
    } catch (error) {
      console.error("Failed to check transaction:", error)
    }
  }

  // Fetch reviews for the viewed user
  const fetchUserReviews = async (targetUserId: number, page: number = 0) => {
    try {
      setReviewsLoading(true)
      const result = await getUserReviews(targetUserId, page, 10)
      if (page === 0) {
        setReviews(result.data)
      } else {
        setReviews((prev) => [...prev, ...result.data])
      }
      setHasMoreReviews(result.page.hasNext)
      setReviewsPage(page)
    } catch (error) {
      console.error("Failed to fetch reviews:", error)
    } finally {
      setReviewsLoading(false)
    }
  }

  // Submit review
  const handleSubmitReview = async () => {
    if (!userId || !currentUser) return
    setIsSubmittingReview(true)
    try {
      await reviewUser(parseInt(userId, 10), {
        rating: reviewRating,
        comment: reviewComment,
      })
      toast.success("Đánh giá thành công!")
      setReviewDialogOpen(false)
      setReviewComment("")
      setReviewRating(5)
      
      // Refresh reviews and metadata
      const targetId = parseInt(userId, 10)
      fetchUserReviews(targetId, 0)
      
      // Refresh metadata to update rating score
      const metadataRes = await getUserMetadataById(targetId)
      if (metadataRes.status.code === "200" && Array.isArray(metadataRes.data) && metadataRes.data.length > 0) {
        setUserMetadata(metadataRes.data[0] as UserMetadataResponse)
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.status?.message || "Đánh giá thất bại. Vui lòng thử lại.")
    } finally {
      setIsSubmittingReview(false)
    }
  }

  // Load reviews and check transaction when user profile is loaded
  useEffect(() => {
    if (userId && userProfile) {
      const targetId = parseInt(userId, 10)
      fetchUserReviews(targetId, 0)
      checkTransaction(targetId)
    }
  }, [userId, userProfile])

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
      <section className="min-w-0 flex-1 space-y-4">
        <UserProfileOverviewSection
          currentUser={userProfile}
          formValues={formValues}
          summary={summary}
        />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_350px]">
          <div className="space-y-4">
            <UserAccountInfoSection currentUser={userProfile} />

            {/* Reviews Section */}
            <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare className="size-5 text-zinc-500 dark:text-zinc-400" />
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">Đánh giá từ người dùng</h3>
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    {reviews.length}
                  </span>
                </div>
                
              </div>

              {reviewsLoading && reviews.length === 0 ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-3">
                      <Skeleton className="size-10 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800" />
                        <Skeleton className="h-3 w-full bg-zinc-200 dark:bg-zinc-800" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : reviews.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <MessageSquare className="mb-2 size-10 text-zinc-300 dark:text-zinc-700" />
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {hasTransaction ? "Chưa có đánh giá nào" : "Chỉ có thể đánh giá sau khi có giao dịch"}
                  </p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[400px] overflow-y-auto">
                  {reviews.map((review) => (
                    <div key={review.reviewId} className="flex gap-3 rounded-lg border border-zinc-100 p-3 dark:border-zinc-800">
                      <Avatar className="size-10 shrink-0 border border-zinc-200 dark:border-zinc-700">
                        <AvatarImage src={review.fromUser.avatarUrl || undefined} alt={review.fromUser.fullName} />
                        <AvatarFallback>{review.fromUser.fullName.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-zinc-900 dark:text-zinc-100">{review.fromUser.fullName}</p>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`size-3 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-zinc-300 dark:text-zinc-600"}`}
                              />
                            ))}
                          </div>
                        </div>
                        {review.comment && (
                          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{review.comment}</p>
                        )}
                        <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
                          {new Date(review.createdAt).toLocaleDateString("vi-VN")}
                        </p>
                      </div>
                    </div>
                  ))}
                  {hasMoreReviews && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => userId && fetchUserReviews(parseInt(userId, 10), reviewsPage + 1)}
                      disabled={reviewsLoading}
                    >
                      {reviewsLoading ? "Đang tải..." : "Xem thêm đánh giá"}
                    </Button>
                  )}
                </div>
              )}
            </div>

            <UserPostsListSection
              posts={displayPosts}
              postsLoading={postsLoading}
              onPostsChange={handlePostsChange}
              showActions={false}
            />
          </div>

          <aside className="space-y-4">
          <UserAddressSection profileAddress={userAddress} isLoading={addressLoading} />
            <UserMediaSection posts={displayPosts} />
          </aside>
        </div>
      </section>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="size-5 text-yellow-500" />
              Đánh giá {userProfile?.fullName}
            </DialogTitle>
            <DialogDescription>
              Chia sẻ trải nghiệm giao dịch của bạn với người dùng này.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Điểm đánh giá
              </label>
              <div className="flex items-center gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setReviewRating(i + 1)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`size-8 ${i < reviewRating ? "fill-yellow-400 text-yellow-400" : "text-zinc-300 dark:text-zinc-600"}`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Nhận xét (tùy chọn)
              </label>
              <Textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Chia sẻ trải nghiệm giao dịch của bạn..."
                className="min-h-24 resize-none"
              />
            </div>

            {!hasTransaction && (
              <div className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <p className="text-sm">Bạn cần có giao dịch hoàn tất với người dùng này để có thể đánh giá.</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialogOpen(false)}>
              Hủy
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={isSubmittingReview || !hasTransaction}
              className="bg-rose-600 hover:bg-rose-700 text-white gap-1.5"
            >
              {isSubmittingReview ? "Đang gửi..." : "Gửi đánh giá"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  )
}
