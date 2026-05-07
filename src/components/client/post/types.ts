export type PostListingStatus = "active" | "hidden" | "sold"

export type PostImage = {
  publicUrl: string
  thumbnailUrl?: string | null
  sortOrder: number
  mediaType?: string
}

export type Post = {
  id: number
  community: string
  author: string
  time: string
  title: string
  price: string
  oldPrice: string
  location: string
  likes: number
  comments: number
  shares: number
  tags: string[]
  conditionBadges: string[]
  description: string
  avatarSrc?: string
  avatarFallback: string
  images?: PostImage[]
  rejectedReason?: string | null
  apiStatus: string
  /** Khi có: dùng cho màn "Bài đăng của tôi" (đang bán / đã ẩn / đã bán). */
  listingStatus?: PostListingStatus
}

export type PostComment = {
  id: number
  author: string
  role?: string
  time: string
  content: string
  votes: number
  avatarFallback: string
  avatarSrc?: string
  imageUrls?: string[]
  replies?: PostComment[]
}

export type SellerProfile = {
  name: string
  subtitle: string
  memberSince: string
  verified: boolean
  topSeller: boolean
  totalDeals: number
  stats: Array<{
    label: string
    value: string
  }>
  location: string
  responseTime: string
}
