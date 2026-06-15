export type PostListingStatus = "active" | "hidden" | "sold";

export type PostImage = {
  publicUrl: string;
  thumbnailUrl?: string | null;
  sortOrder: number;
  mediaType?: string;
};

export type Category = {
  categoryId: number;
  name: string;
  iconUrl?: string | null;
};

export type Brand = {
  brandId: number;
  name: string;
  logoUrl?: string | null;
};

export type Author = {
  userId: number;
  fullName: string;
  avatarUrl?: string | null;
  phone?: string;
};

export type Address = {
  addressId: number;
  fullAddress: string;
  district: string;
  city: string;
};

export type PostAttribute = {
  attributeKey: string;
  attributeValue: string;
  sortOrder: number;
};

export type ApiPost = {
  postId: number;
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  conditionGrade: string;
  status: string;
  createdAt: string | null;
  updatedAt: string | null;
  approvedBy: number | null;
  approvedAt: string | null;
  rejectedReason: string | null;
  currentUserReaction: string | null;
  reactionCount?: number;
  topReaction?: string;
  category: Category;
  brand: Brand;
  author: Author;
  address: Address;
  images: PostImage[];
  attributes: PostAttribute[];
  tags: string[];
  commentCount?: number;
};

export type Post = {
  id: number;
  authorId?: number; // author userId for checking if own post
  community: string;
  author: string;
  time: string;
  title: string;
  price: string;
  oldPrice: string;
  location: string;
  likes: number;
  likesCount?: number;
  reactionCount?: number;
  topReaction?: string;
  comments: number;
  shares: number;
  tags: string[];
  conditionBadges: string[];
  description: string;
  avatarSrc?: string;
  avatarFallback: string;
  images?: PostImage[];
  rejectedReason?: string | null;
  violationReason?: string | null;
  apiStatus: string;
  currentUserReaction?: string;
  listingStatus?: PostListingStatus;
  commentCount?: number;
  city?: string;
  // Author info for review button visibility check
  authorInfo?: {
    userId: number;
    fullName: string;
    avatarUrl?: string | null;
    phone?: string | null;
  };
};

export type PostComment = {
  id: number;
  author: string;
  role?: string;
  time: string;
  content: string;
  votes: number;
  avatarFallback: string;
  avatarSrc?: string;
  imageUrls?: string[];
  replies?: PostComment[];
  // API fields
  commentId?: number;
  userReactionComment?: string | null;
  mediaInfoList?: Array<{
    publicUrl: string;
    thumbnailUrl?: string | null;
    width?: number;
    height?: number;
    sortOrder?: number | null;
    mediaType?: string;
  }>;
  createdAt?: string;
  updatedAt?: string;
};

export type SellerProfile = {
  sellerUserId?: number;
  name: string;
  subtitle: string;
  memberSince: string;
  verified: boolean;
  topSeller: boolean;
  totalDeals: number;
  stats: Array<{
    label: string;
    value: string;
  }>;
  location: string;
  responseTime: string;
  avatarUrl?: string;
  rating?: number;
  responseRate?: number;
  trustScore?: number;
  countFollow?: number;
  postSellerList?: Array<{
    postId: number;
    title: string;
    price: string;
    formattedPrice: string;
    thumbnailUrl: string | null;
    mediaType: string | null;
    countReaction: number;
    countComment: number;
    postedAt: string;
  }>;
};
