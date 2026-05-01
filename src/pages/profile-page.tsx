import { useMemo, useState } from "react"
import { LeftSidebar } from "@/components/layout/left-sidebar-client"
import {
  categoryItems,
  discoverItems,
  helpItems,
  mineItems,
} from "@/components/client/home/mock-data"
import {
  ProfileOverviewCard,
  AccountInfoCard,
  PostsListCard,
  AddressCard,
  MediaCard,
  SystemUpdateCard,
} from "@/components/client/profile"
import type { User } from "@/types/auth"
import { useAppDispatch, useAppSelector } from "../store"
import { logout } from "../store/slices/authSlice"
import { toast } from "sonner"

type PostStatus = "PENDING" | "APPROVED" | "REJECTED" | "SOLD"
type MediaType = "IMAGE" | "VIDEO"
import { useLogout } from "@/hooks/useLogout"


type ProfileAddress = {
  addressId: number
  province: string
  district: string
  ward?: string
  addressLine?: string
  isDefault: boolean
}

type ProfilePostImage = {
  imageId: number
  mediaType: MediaType
  objectKey: string
  fileName: string
  sortOrder: number
}

type ProfilePost = {
  postId: number
  title: string
  categoryName: string
  brandName?: string
  price: number
  originalPrice?: number
  conditionGrade?: string
  status: PostStatus
  createdAt: string
  address: Pick<ProfileAddress, "province" | "district" | "ward">
  images: ProfilePostImage[]
}

const mockAddresses: ProfileAddress[] = [
  {
    addressId: 1,
    province: "Hà Nội",
    district: "Cầu Giấy",
    ward: "Dịch Vọng Hậu",
    addressLine: "Số 12, ngõ 32 Trần Quốc Vượng",
    isDefault: true,
  },
]

const mockPosts: ProfilePost[] = [
  {
    postId: 501,
    title: "MacBook Pro M1 16GB/512GB - Ngoại hình 99%",
    categoryName: "Laptop / PC",
    brandName: "Apple",
    price: 20900000,
    originalPrice: 23500000,
    conditionGrade: "A",
    status: "APPROVED",
    createdAt: "2026-04-17 20:30",
    address: { province: "Hà Nội", district: "Cầu Giấy", ward: "Mai Dịch" },
    images: [
      {
        imageId: 1,
        mediaType: "IMAGE",
        objectKey: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=1200",
        fileName: "macbook-1.jpg",
        sortOrder: 1,
      },
      {
        imageId: 2,
        mediaType: "IMAGE",
        objectKey: "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?w=1200",
        fileName: "macbook-2.jpg",
        sortOrder: 2,
      },
    ],
  },
  {
    postId: 502,
    title: "iPhone 14 Pro Max 256GB - Fullbox, pin 97%",
    categoryName: "Điện thoại",
    brandName: "Apple",
    price: 18500000,
    originalPrice: 22000000,
    conditionGrade: "A",
    status: "PENDING",
    createdAt: "2026-04-19 08:05",
    address: { province: "Hà Nội", district: "Đống Đa", ward: "Láng Hạ" },
    images: [
      {
        imageId: 3,
        mediaType: "IMAGE",
        objectKey: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200",
        fileName: "iphone-1.jpg",
        sortOrder: 1,
      },
    ],
  },
  {
    postId: 503,
    title: "Sony WH-1000XM5 - Đen nhám, còn bảo hành",
    categoryName: "Âm thanh",
    brandName: "Sony",
    price: 6200000,
    originalPrice: 7100000,
    conditionGrade: "A-",
    status: "SOLD",
    createdAt: "2026-04-13 16:20",
    address: { province: "Hà Nội", district: "Hai Bà Trưng", ward: "Phố Huế" },
    images: [
      {
        imageId: 4,
        mediaType: "IMAGE",
        objectKey: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=1200",
        fileName: "sony-headphone.jpg",
        sortOrder: 1,
      },
    ],
  },
]

export function ProfilePage() {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.auth)
  const logoutHandler = useLogout()


  const [profileAddress] = useState<ProfileAddress>(
    mockAddresses[0] ?? {
      addressId: 0,
      province: "",
      district: "",
      ward: "",
      addressLine: "",
      isDefault: true,
    }
  )
  const [formValues, setFormValues] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    bio: user?.bio || "",
    avatarUrl: user?.avatarUrl || "",
    province: mockAddresses[0]?.province ?? "",
    district: mockAddresses[0]?.district ?? "",
    ward: mockAddresses[0]?.ward ?? "",
    addressLine: mockAddresses[0]?.addressLine ?? "",
  })
  const [saveMessage, setSaveMessage] = useState("")
  const [avatarMessage, setAvatarMessage] = useState("")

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
    createdAt: "",
    updatedAt: "",
    deletedAt: null,
  }

  const handleFieldChange = (field: keyof typeof formValues, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }))
  }

  const handleAvatarFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      setAvatarMessage("Vui lòng chọn file ảnh hợp lệ.")
      return
    }

    const maxSizeInBytes = 5 * 1024 * 1024
    if (file.size > maxSizeInBytes) {
      setAvatarMessage("Ảnh quá lớn. Vui lòng chọn ảnh nhỏ hơn 5MB.")
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const nextAvatar = typeof reader.result === "string" ? reader.result : ""
      if (!nextAvatar) return
      setFormValues((prev) => ({ ...prev, avatarUrl: nextAvatar }))
      setAvatarMessage("Đã chọn ảnh mới. Bấm 'Lưu thay đổi' để cập nhật.")
    }
    reader.readAsDataURL(file)
    event.target.value = ""
  }

  const handleSaveProfile = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaveMessage("Đã lưu thay đổi hồ sơ.")
    toast.success("Cập nhật hồ sơ thành công!", { position: "top-right" })
  }

  const handleResetForm = () => {
    setFormValues({
      fullName: user?.fullName || "",
      phone: user?.phone || "",
      bio: user?.bio || "",
      avatarUrl: user?.avatarUrl || "",
      province: mockAddresses[0]?.province ?? "",
      district: mockAddresses[0]?.district ?? "",
      ward: mockAddresses[0]?.ward ?? "",
      addressLine: mockAddresses[0]?.addressLine ?? "",
    })
    setSaveMessage("")
    setAvatarMessage("")
  }

  const handleLogout = () => {
    logoutHandler()
  }

  return (
    <main className="mx-auto flex w-full max-w-[1380px] gap-6 px-4 py-4">
      <LeftSidebar
        discoverItems={discoverItemsFlat}
        categoryItems={categoryItems}
        mineItems={mineItemsProfile}
        helpItems={helpItems}
      />

      <section className="min-w-0 flex-1 space-y-4">
        <ProfileOverviewCard
          currentUser={currentUser}
          formValues={formValues}
          summary={summary}
        />

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <AccountInfoCard currentUser={currentUser} />
            <PostsListCard posts={mockPosts} />
          </div>

          <aside className="space-y-4">
            <AddressCard defaultAddress={profileAddress} />
            <MediaCard posts={mockPosts} />
            <SystemUpdateCard currentUser={currentUser} />
          </aside>
        </div>
      </section>
    </main>
  )
}
