import type {
  Post,
  PostComment,
  SellerProfile,
} from "./types"

/** Handle bài đăng của user demo (khớp sidebar "TechCũ"). */
export const MOCK_MY_POST_AUTHOR = "techcu"

export const posts: Post[] = [
  {
    id: 1,
    community: "nguyenthanh99",
    author: "nguyenthanh99",
    time: "2 giờ trước",
    title: "iPhone 14 Pro Max 256GB - Deep Purple, fullbox, pin 97%",
    price: "18.500.000 đ",
    oldPrice: "22.000.000 đ",
    location: "Đống Đa, Hà Nội",
    likes: 247,
    comments: 38,
    shares: 12,
    tags: ["iPhone", "Apple", "14 Pro Max", "256GB"],
    conditionBadges: ["Còn BH 6 tháng", "Fullbox", "Pin 97%"],
    description:
      "Máy đẹp như mới, không trầy xước, còn bảo hành hãng đến 12/2025. Đầy đủ phụ kiện, có thể kiểm tra tại nhà.",
    avatarSrc: "https://i.pravatar.cc/80?img=11",
    avatarFallback: "NT",
  },
  {
    id: 2,
    community: "minhhoang.dev",
    author: "minhhoang.dev",
    time: "3 giờ trước",
    title: "MacBook Pro M1 16GB/512GB - bản US, ngoại hình 99%",
    price: "20.900.000 đ",
    oldPrice: "23.500.000 đ",
    location: "Cầu Giấy, Hà Nội",
    likes: 189,
    comments: 26,
    shares: 8,
    tags: ["MacBook", "Apple", "M1", "16GB RAM"],
    conditionBadges: ["Sạc 84 lần", "Pin 90%", "Có hộp"],
    description:
      "Dòng máy chạy mượt cho học tập và làm việc, đã dán full skin chống xước. Bao test kỹ trước khi chốt.",
    avatarSrc: "https://i.pravatar.cc/80?img=8",
    avatarFallback: "MH",
  },
  {
    id: 3,
    community: "duc_audio",
    author: "duc_audio",
    time: "5 giờ trước",
    title: "Tai nghe Sony WH-1000XM5 màu đen, còn bảo hành chính hãng",
    price: "6.200.000 đ",
    oldPrice: "7.100.000 đ",
    location: "Hai Bà Trưng, Hà Nội",
    likes: 133,
    comments: 15,
    shares: 6,
    tags: ["Sony", "WH-1000XM5", "Chống ồn"],
    conditionBadges: ["BH 9 tháng", "Like new", "Đủ phụ kiện"],
    description:
      "Âm thanh sạch, chống ồn tốt, earcup còn mới. Có thể test trực tiếp tại quán cafe hoặc nhà riêng.",
    avatarSrc: "https://i.pravatar.cc/80?img=26",
    avatarFallback: "DA",
  },
  {
    id: 4,
    community: "phu_kien_xanh",
    author: "phu_kien_xanh",
    time: "7 giờ trước",
    title: "Màn hình LG 27 inch 2K, tấm nền IPS, phù hợp làm việc thiết kế",
    price: "4.850.000 đ",
    oldPrice: "5.600.000 đ",
    location: "Thanh Xuân, Hà Nội",
    likes: 96,
    comments: 19,
    shares: 7,
    tags: ["Màn hình", "LG", "2K", "IPS"],
    conditionBadges: ["BH 5 tháng", "No dead pixel", "Kèm dây"],
    description:
      "Màu sắc chuẩn, không ám màu, chân đế chắc chắn. Đã vệ sinh sạch và đóng gói kỹ để vận chuyển.",
    avatarSrc: "https://i.pravatar.cc/80?img=33",
    avatarFallback: "PX",
  },
  {
    id: 5,
    community: "camera_hanoi",
    author: "camera_hanoi",
    time: "9 giờ trước",
    title: "Fujifilm X-T30 II + kit 15-45mm, chụp đẹp quay 4K ổn định",
    price: "17.300.000 đ",
    oldPrice: "19.000.000 đ",
    location: "Hoàn Kiếm, Hà Nội",
    likes: 211,
    comments: 41,
    shares: 17,
    tags: ["Fujifilm", "X-T30 II", "Mirrorless"],
    conditionBadges: ["Shot 5k", "Bảo hành shop", "Có túi máy"],
    description:
      "Máy giữ gìn kỹ, ngoại hình đẹp, lens trong. Phù hợp cả người mới lẫn người chụp dịch vụ bán chuyên.",
    avatarSrc: "https://i.pravatar.cc/80?img=51",
    avatarFallback: "CH",
  },
  {
    id: 6,
    community: "console_zone",
    author: "console_zone",
    time: "11 giờ trước",
    title: "PlayStation 5 slim 1TB + tay cầm extra, game digital bản quyền",
    price: "12.900.000 đ",
    oldPrice: "14.200.000 đ",
    location: "Nam Từ Liêm, Hà Nội",
    likes: 305,
    comments: 57,
    shares: 23,
    tags: ["PS5", "Sony", "Console", "Gaming"],
    conditionBadges: ["Pin tay cầm tốt", "Fullbox", "Có bill"],
    description:
      "Máy chạy êm, không nóng bất thường, đã reset sạch tài khoản. Tặng kèm dock sạc và cover chống bụi.",
    avatarSrc: "https://i.pravatar.cc/80?img=61",
    avatarFallback: "CZ",
  },
  {
    id: 7,
    community: "TechCũ",
    author: MOCK_MY_POST_AUTHOR,
    time: "1 ngày trước",
    title: "iPad Air M1 64GB WiFi — máy đẹp, pin ổn, kèm ốp + bút",
    price: "9.200.000 đ",
    oldPrice: "10.500.000 đ",
    location: "Cầu Giấy, Hà Nội",
    likes: 54,
    comments: 9,
    shares: 2,
    tags: ["iPad", "Apple", "M1", "WiFi"],
    conditionBadges: ["Pin 92%", "Có hộp", "Zin"],
    description:
      "Mình dùng kỹ, màn không ám, Face ID hoạt động chuẩn. Có bill mua tại TGDD, bao test tại nhà trong ngày.",
    avatarSrc: "https://i.pravatar.cc/80?img=68",
    avatarFallback: "TC",
    listingStatus: "active",
  },
  {
    id: 8,
    community: "TechCũ",
    author: MOCK_MY_POST_AUTHOR,
    time: "4 ngày trước",
    title: "Samsung Galaxy S22 128GB — đã bán, giữ làm mẫu giao diện",
    price: "7.800.000 đ",
    oldPrice: "8.900.000 đ",
    location: "Đống Đa, Hà Nội",
    likes: 112,
    comments: 21,
    shares: 4,
    tags: ["Samsung", "S22", "128GB"],
    conditionBadges: ["Đã bán", "Zin"],
    description:
      'Tin đã chốt với người mua tại Hà Nội. Giữ lại bài để bạn xem trạng thái "Đã bán" trên giao diện quản lý.',
    avatarSrc: "https://i.pravatar.cc/80?img=68",
    avatarFallback: "TC",
    listingStatus: "sold",
  },
  {
    id: 9,
    community: "TechCũ",
    author: MOCK_MY_POST_AUTHOR,
    time: "1 tuần trước",
    title: "Chuột Logitech MX Master 3 — tạm ẩn, đang cập nhật ảnh",
    price: "1.450.000 đ",
    oldPrice: "1.690.000 đ",
    location: "Hà Nội",
    likes: 31,
    comments: 5,
    shares: 1,
    tags: ["Logitech", "MX Master", "Chuột"],
    conditionBadges: ["Like new"],
    description:
      "Mình tạm ẩn bài để chụp lại ảnh thật. Máy hoạt động tốt, cuộn và gesture mượt.",
    avatarSrc: "https://i.pravatar.cc/80?img=68",
    avatarFallback: "TC",
    listingStatus: "hidden",
  },
]

export const sellerProfile: SellerProfile = {
  name: "Trần Nguyễn",
  subtitle: "uytannguyen.tech",
  memberSince: "Thành viên từ T3 2023",
  verified: true,
  topSeller: true,
  totalDeals: 156,
  stats: [
    { label: "Đánh giá", value: "4.9" },
    { label: "Phản hồi", value: "98%" },
    { label: "Uy tín", value: "820" },
  ],
  location: "Hà Nội, Cầu Giấy",
  responseTime: "Thường trả lời trong 1 giờ",
}

export const commentsByPostId: Record<number, PostComment[]> = {
  1: [
    {
      id: 1,
      author: "qualityvote2",
      role: "MOD",
      time: "3 ngày trước",
      content:
        "Bài đăng đã được xác minh. Người mua nên kiểm tra serial và ngoại hình máy trước khi chốt.",
      votes: 48,
      avatarFallback: "QV",
      replies: [
        {
          id: 11,
          author: "dealhunter_88",
          time: "2 ngày trước",
          content:
            "Cảm ơn mod. Bạn bán có cho kiểm tra pin bằng 3uTools trước khi cọc không?",
          votes: 9,
          avatarFallback: "DH",
          imageUrls: ["https://picsum.photos/seed/comment-pin/400/280"],
          replies: [
            {
              id: 111,
              author: "nguyenthanh99",
              role: "OP",
              time: "2 ngày trước",
              content:
                "Có nhé bạn, mình cho check trực tiếp tại chỗ và quay video toàn bộ quá trình test.",
              votes: 15,
              avatarFallback: "NT",
            },
          ],
        },
      ],
    },
    {
      id: 2,
      author: "puzzleheaded-ear5224",
      time: "3 ngày trước",
      content:
        "Mình đã mua tại shop này rồi, tư vấn kỹ và cho test pin đầy đủ. Bạn nên check thêm Face ID nhé.",
      votes: 18,
      avatarFallback: "PE",
      imageUrls: [
        "https://picsum.photos/seed/faceid-check/360/360",
        "https://picsum.photos/seed/battery-health/360/360",
      ],
      replies: [
        {
          id: 21,
          author: "hy_nohks",
          time: "2 ngày trước",
          content:
            "Chuẩn luôn, mình cũng từng mua máy ở đây. Khâu hậu mãi phản hồi nhanh.",
          votes: 5,
          avatarFallback: "HN",
          replies: [
            {
              id: 211,
              author: "d_yolo",
              time: "6 giờ trước",
              content:
                "Có hỗ trợ đổi trả trong 7 ngày không bạn? Mình ở ngoại tỉnh nên hơi lăn tăn.",
              votes: 2,
              avatarFallback: "DY",
              replies: [
                {
                  id: 2111,
                  author: "nguyenthanh99",
                  role: "OP",
                  time: "5 giờ trước",
                  content:
                    "Bên mình hỗ trợ đổi nếu lỗi phần cứng trong 7 ngày đầu, có biên nhận rõ ràng.",
                  votes: 6,
                  avatarFallback: "NT",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 3,
      author: "itz_oasis",
      time: "2 ngày trước",
      content:
        "Giá này khá ổn nếu phụ kiện zin. Chủ thớt có hỗ trợ ship cod ngoại tỉnh không?",
      votes: 7,
      avatarFallback: "IO",
      replies: [
        {
          id: 31,
          author: "otherwise_lion_4544",
          time: "1 ngày trước",
          content:
            "Mình từng COD rồi, shop đóng gói rất kỹ. Nhận hàng mới thanh toán nên khá yên tâm.",
          votes: 4,
          avatarFallback: "OL",
        },
        {
          id: 32,
          author: "contractnational2680",
          time: "20 giờ trước",
          content:
            "Bạn chủ bài nhớ gửi thêm video test loa ngoài và camera trước khi gửi nhé.",
          votes: 3,
          avatarFallback: "CN",
          imageUrls: ["https://picsum.photos/seed/packaging-box/420/300"],
        },
      ],
    },
  ],
  2: [
    {
      id: 4,
      author: "maclover_hn",
      time: "1 ngày trước",
      content: "Máy còn AppleCare không bạn? Mình quan tâm qua xem trực tiếp.",
      votes: 11,
      avatarFallback: "ML",
      imageUrls: [
        "https://picsum.photos/seed/macbook-angle/480/320",
        "https://picsum.photos/seed/macbook-screen/480/320",
        "https://picsum.photos/seed/macbook-keyboard/480/320",
      ],
    },
  ],
}

export function getPostById(postId: number) {
  return posts.find((post) => post.id === postId)
}
