# PHẦN ĐẶC TẢ YÊU CẦU HỆ THỐNG — TECHcycle

> **Tên hệ thống:** TechCycle — Hệ thống mua bán và trao đổi sản phẩm công nghệ cũ
> **Phiên bản tài liệu:** 1.0
> **Ngày cập nhật:** 25/05/2026
> **Tác giả:** [Họ tên sinh viên]
> **GVHD:** [Họ tên giảng viên hướng dẫn]

---

## MỤC LỤC

1. [Giới thiệu hệ thống](#1-giới-thiệu-hệ-thống)
2. [Các tác nhân hệ thống](#2-các-tác-nhân-hệ-thống)
3. [Các yêu cầu của hệ thống](#3-các-yêu-cầu-của-hệ-thống)
4. [Các chức năng của hệ thống](#4-các-chức-năng-của-hệ-thống)

---

## 1. Giới thiệu hệ thống

### 1.1 Tổng quan

**TechCycle** là nền tảng thương mại điện tử phi tập trung, phục vụ cộng đồng sinh viên và người dùng trong việc mua bán, trao đổi các sản phẩm công nghệ cũ (điện thoại, laptop, tablet, phụ kiện, …). Hệ thống được xây dựng theo kiến trúc **Microservices** với:

- **Frontend:** ReactJS + TypeScript + Vite, quản lý trạng thái qua React Context, giao diện đáp ứng với TailwindCSS
- **Backend:** NodeJS + ExpressJS + TypeScript, xác thực JWT, giao tiếp RESTful
- **Database:** MongoDB (NoSQL), thiết kế schema theo mô hình hướng tài liệu
- **AI Moderation Engine:** Module kiểm duyệt tự động bài đăng dựa trên xử lý ngôn ngữ tự nhiên (NLP)
- **Real-time:** Socket.IO cho tính năng nhắn tin và thông báo thời gian thực

### 1.2 Mục tiêu hệ thống

- Tạo sàn thương mại điện tử cho sản phẩm công nghệ cũ với chi phí vận hành thấp
- Hỗ trợ kiểm duyệt tự động bằng AI để giảm tải cho quản trị viên
- Cung cấp hệ thống đánh giá uy tín người bán minh bạch, giúp người mua yên tâm hơn
- Tích hợp nhắn tin real-time và gọi điện tích hợp để hỗ trợ giao dịch nhanh chóng
- Quản lý tranh chấp và khiếu nại có hệ thống

---

## 2. Các tác nhân hệ thống

Hệ thống **TechCycle** gồm **4 tác nhân chính** được mô tả chi tiết như sau:

### 2.1 Biểu đồ tác nhân (Use-Case Diagram)

```
┌─────────────────────────────────────────────────────────────────┐
│                     HỆ THỐNG TECHcycle                          │
│                                                                 │
│   ┌──────────────┐    ┌──────────────┐    ┌──────────────────┐  │
│   │   KHÁCH HÀNG  │    │   NGƯỜI DÙNG  │    │    ADMIN        │  │
│   │  (Chưa đăng   │    │  (Đã đăng nhập)│    │  (Quản trị viên)│  │
│   │   nhập)       │    │               │    │                 │  │
│   └───────┬───────┘    └───────┬───────┘    └────────┬────────┘  │
│           │                    │                      │          │
│           │    ┌───────────────┴──────────────┐       │          │
│           │    │      NGƯỜI DÙNG ĐÃ ĐĂNG NHẬP  │       │          │
│           │    │  ┌──────┐  ┌──────┐  ┌──────┐ │       │          │
│           │    │  │ MUA  │  │ BÁN  │  │CHUNG │ │       │          │
│           │    │  │HÀNG  │  │HÀNG  │  │      │ │       │          │
│           │    │  └──────┘  └──────┘  └──────┘ │       │          │
│           │    └────────────────────────────────┘       │          │
│           │                                             │          │
│           └──────────┐           ┌─────────────────────┘          │
│                      │           │                                 │
│              ┌───────┴───────────┴───────┐                        │
│              │       AI ENGINE           │                        │
│              │  (Kiểm duyệt tự động)     │                        │
│              └───────────────────────────┘                        │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 Chi tiết từng tác nhân

---

#### Tác nhân 1: Khách hàng (Guest User)

| Thuộc tính | Mô tả |
|---|---|
| **Mã tác nhân** | `ACTOR-001` |
| **Tên** | Khách hàng (Guest) |
| **Định danh** | Người dùng chưa đăng nhập hoặc chưa có tài khoản hệ thống |
| **Vai trò hệ thống** | `guest` |
| **Mô tả** | Người dùng chưa xác thực danh tính, có thể truy cập một số nội dung công khai của hệ thống nhưng bị giới hạn quyền thao tác |
| **Số lượng dự kiến** | Không giới hạn |

**Các quyền hạn (Use-cases được phép):**

| STT | Mã UC | Tên use-case | Mô tả |
|-----|-------|-------------|--------|
| 1 | UC-001 | Đăng ký tài khoản | Tạo tài khoản mới với email và mật khẩu |
| 2 | UC-002 | Đăng nhập | Xác thực thông tin đăng nhập, nhận JWT token |
| 3 | UC-003 | Xem danh sách bài đăng | Duyệt các bài đăng sản phẩm công nghệ đang được bán |
| 4 | UC-004 | Tìm kiếm bài đăng | Tìm kiếm theo tên sản phẩm, danh mục, thương hiệu, mức giá |
| 5 | UC-005 | Xem chi tiết bài đăng | Xem hình ảnh, mô tả, tình trạng, giá, thông tin người bán |
| 6 | UC-006 | Xem hồ sơ người bán | Xem thông tin công khai của người bán (điểm uy tín, đánh giá) |
| 7 | UC-007 | Quên mật khẩu | Gửi yêu cầu đặt lại mật khẩu qua email |

---

#### Tác nhân 2: Người dùng đã đăng nhập (Authenticated User)

| Thuộc tính | Mô tả |
|---|---|
| **Mã tác nhân** | `ACTOR-002` |
| **Tên** | Người dùng (Member) |
| **Định danh** | Người dùng đã hoàn tất đăng ký và đăng nhập thành công vào hệ thống |
| **Vai trò hệ thống** | `user` |
| **Mô tả** | Thành viên chính của hệ thống, có đầy đủ quyền thực hiện giao dịch mua bán, tương tác với cộng đồng và quản lý tài khoản cá nhân |
| **Số lượng dự kiến** | Không giới hạn |

**Các quyền hạn (Use-cases được phép):**

| STT | Mã UC | Tên use-case | Mô tả |
|-----|-------|-------------|--------|
| 8 | UC-008 | Đăng xuất | Kết thúc phiên đăng nhập, xóa token phía client |
| 9 | UC-009 | Quản lý thông tin cá nhân | Cập nhật họ tên, số điện thoại, địa chỉ nhận hàng |
| 10 | UC-010 | Đổi mật khẩu | Thay đổi mật khẩu đăng nhập khi biết mật khẩu cũ |
| 11 | UC-011 | Xóa tài khoản | Yêu cầu xóa tài khoản và toàn bộ dữ liệu liên quan |
| 12 | UC-012 | Xem bài đăng gợi ý | Xem danh sách bài đăng được gợi ý dựa trên lịch sử hành vi cá nhân |
| 13 | UC-013 | Xác nhận đặt hàng | Chọn sản phẩm, hình thức thanh toán và xác nhận đặt hàng |
| 14 | UC-014 | Nhắn tin với người bán | Gửi và nhận tin nhắn real-time với người bán qua Socket.IO |
| 15 | UC-015 | Gọi điện tích hợp | Thực hiện cuộc gọi thoại trực tiếp trong hệ thống |
| 16 | UC-016 | Đánh giá bài đăng | Đánh giá và cho điểm sao sau giao dịch |
| 17 | UC-017 | Đánh giá người bán | Đánh giá uy tín người bán sau giao dịch |
| 18 | UC-018 | Gửi khiếu nại | Gửi khiếu nại khi phát sinh tranh chấp giao dịch |
| 19 | UC-019 | Tạo bài đăng bán hàng | Tạo bài đăng mới với thông tin sản phẩm đầy đủ |
| 20 | UC-020 | Xem kết quả kiểm duyệt AI | Xem trạng thái duyệt bài: được duyệt, từ chối, gợi ý chỉnh sửa |
| 21 | UC-021 | Chỉnh sửa bài đăng | Chỉnh sửa nội dung bài đăng sau phản hồi từ AI |
| 22 | UC-022 | Quản lý bài đăng | Chỉnh sửa, ẩn, xóa bài đăng của bản thân |
| 23 | UC-023 | Quản lý đơn hàng (người bán) | Xác nhận đơn hàng, cập nhật trạng thái giao hàng |
| 24 | UC-024 | Nhắn tin với người mua | Gửi và nhận tin nhắn real-time với người mua |
| 25 | UC-025 | Gọi điện tích hợp (người bán) | Thực hiện cuộc gọi thoại với người mua |
| 26 | UC-026 | Nhận thông báo | Nhận thông báo khi có đơn hàng mới hoặc tin nhắn |
| 27 | UC-027 | Lưu bài đăng | Lưu bài đăng yêu thích vào danh sách |
| 28 | UC-028 | Theo dõi người bán | Theo dõi (follow) các người bán khác |
| 29 | UC-029 | Bình luận bài đăng | Bình luận và trả lời bình luận trên bài đăng |
| 30 | UC-030 | Thích bài đăng | Thả reaction (thích, yêu thích, vui, …) cho bài đăng |
| 31 | UC-031 | Xem lịch sử giao dịch | Xem danh sách giao dịch mua và bán đã thực hiện |
| 32 | UC-032 | Quản lý đơn hàng (người mua) | Theo dõi trạng thái đơn hàng đã đặt |
| 33 | UC-033 | Quản lý thông báo | Xem, đánh dấu đã đọc, xóa thông báo |

---

#### Tác nhân 3: Quản trị viên (Admin)

| Thuộc tính | Mô tả |
|---|---|
| **Mã tác nhân** | `ACTOR-003` |
| **Tên** | Quản trị viên (Administrator) |
| **Định danh** | Người quản trị hệ thống, có quyền cao nhất trong việc quản lý nội dung và người dùng |
| **Vai trò hệ thống** | `admin` hoặc `administrator` |
| **Mô tả** | Người có nhiệm vụ giám sát toàn bộ hoạt động của hệ thống, quản lý người dùng, xử lý báo cáo/khiếu nại và kiểm duyệt nội dung vi phạm |
| **Số lượng dự kiến** | 2–5 người |

**Các quyền hạn (Use-cases được phép):**

| STT | Mã UC | Tên use-case | Mô tả |
|-----|-------|-------------|--------|
| 34 | UC-034 | Đăng nhập trang quản trị | Đăng nhập riêng vào trang quản trị với tài khoản admin |
| 35 | UC-035 | Đăng xuất trang quản trị | Kết thúc phiên quản trị |
| 36 | UC-036 | Quản lý tài khoản người dùng | Xem, khóa, mở khóa, xóa tài khoản người dùng |
| 37 | UC-037 | Quản lý bài đăng | Xem, ẩn, xóa bài đăng vi phạm hoặc không phù hợp |
| 38 | UC-038 | Xử lý khiếu nại | Xem, phản hồi và giải quyết khiếu nại từ người dùng |
| 39 | UC-039 | Xử lý tranh chấp | Xem chi tiết tranh chấp giữa người mua và người bán |
| 40 | UC-040 | Xem thống kê hệ thống | Xem số liệu thống kê: bài đăng, người dùng mới, giao dịch |
| 41 | UC-041 | Xuất báo cáo | Xuất báo cáo hoạt động hệ thống theo khoảng thời gian |
| 42 | UC-042 | Quản lý duyệt bài | Duyệt/thủ công các bài đăng bị AI từ chối |
| 43 | UC-043 | Quản lý danh mục sản phẩm | Thêm, sửa, xóa danh mục và thương hiệu |
| 44 | UC-044 | Quản lý bình luận | Xóa bình luận vi phạm |
| 45 | UC-045 | Quản lý thông báo hệ thống | Gửi thông báo đến toàn bộ người dùng |
| 46 | UC-046 | Quản lý cấu hình AI | Xem lịch sử duyệt bài của AI, điều chỉnh ngưỡng kiểm duyệt |

---

#### Tác nhân 4: AI Engine (Hệ thống con tự động)

| Thuộc tính | Mô tả |
|---|---|
| **Mã tác nhân** | `ACTOR-004` |
| **Tên** | AI Engine — Hệ thống kiểm duyệt tự động |
| **Định danh** | Module xử lý ngôn ngữ tự nhiên (NLP) tích hợp trong backend |
| **Vai trò hệ thống** | `system` |
| **Mô tả** | Hệ thống con tự động phân tích nội dung bài đăng (văn bản, hình ảnh) để phát hiện vi phạm chính sách và đưa ra quyết định duyệt bài |
| **Loại** | Non-human Actor (System Actor) |

**Các quyền hạn (Use-cases tự động):**

| STT | Mã UC | Tên use-case | Mô tả |
|-----|-------|-------------|--------|
| 47 | UC-047 | Phân tích nội dung văn bản | Phát hiện từ khóa cấm, nội dung nhạy cảm, spam |
| 48 | UC-048 | Kiểm tra hình ảnh | Phát hiện hình ảnh vi phạm (nội dung 18+, bản quyền,…) |
| 49 | UC-049 | Đánh giá mức độ vi phạm | Phân loại mức độ vi phạm: nhẹ, trung bình, nghiêm trọng |
| 50 | UC-050 | Đưa ra quyết định duyệt bài | Duyệt tự động, từ chối, hoặc chuyển về quản trị viên |
| 51 | UC-051 | Gợi ý chỉnh sửa | Gửi phản hồi kèm gợi ý chỉnh sửa cụ thể cho người đăng |
| 52 | UC-052 | Ghi log kiểm duyệt | Lưu lịch sử kiểm duyệt phục vụ audit |

---

## 3. Các yêu cầu của hệ thống

### 3.1 Yêu cầu đối với người dùng chưa có tài khoản (Khách)

| Mã yêu cầu | Tên yêu cầu | Mô tả chi tiết |
|------------|-------------|----------------|
| FR-G001 | Xem danh sách sản phẩm | Khách có thể xem danh sách các bài đăng sản phẩm công nghệ đang được bán mà không cần đăng nhập |
| FR-G002 | Tìm kiếm sản phẩm | Khách có thể tìm kiếm theo tên sản phẩm, danh mục, thương hiệu, mức giá |
| FR-G003 | Xem chi tiết sản phẩm | Khách có thể xem chi tiết bài đăng bao gồm hình ảnh, mô tả, tình trạng, giá, thông tin người bán |
| FR-G004 | Xem hồ sơ người bán | Khách có thể xem điểm uy tín và đánh giá công khai của người bán |
| FR-G005 | Đăng ký tài khoản | Khách có thể tạo tài khoản mới để trở thành thành viên |
| FR-G006 | Đăng nhập | Khách có thể đăng nhập với tài khoản đã có |
| FR-G007 | Quên mật khẩu | Khách có thể yêu cầu đặt lại mật khẩu qua email |

### 3.2 Yêu cầu đối với người dùng đã đăng nhập (Thành viên)

#### 3.2.1 Nhóm chức năng Tài khoản

| Mã yêu cầu | Tên yêu cầu | Mô tả chi tiết |
|------------|-------------|----------------|
| FR-U001 | Đăng nhập | Người dùng đăng nhập với email và mật khẩu, nhận JWT token |
| FR-U002 | Đăng xuất | Người dùng đăng xuất khỏi hệ thống, xóa token |
| FR-U003 | Đổi mật khẩu | Người dùng thay đổi mật khẩu khi biết mật khẩu cũ |
| FR-U004 | Quên mật khẩu | Người dùng yêu cầu đặt lại mật khẩu qua email |
| FR-U005 | Cập nhật thông tin cá nhân | Cập nhật họ tên, số điện thoại, địa chỉ nhận hàng, ảnh đại diện |
| FR-U006 | Xóa tài khoản | Người dùng yêu cầu xóa tài khoản; dữ liệu cá nhân được xóa theo chính sách bảo mật |

#### 3.2.2 Nhóm chức năng Mua hàng

| Mã yêu cầu | Tên yêu cầu | Mô tả chi tiết |
|------------|-------------|----------------|
| FR-U007 | Xem danh sách bài đăng | Xem toàn bộ bài đăng sản phẩm công nghệ đang được bán |
| FR-U008 | Tìm kiếm bài đăng | Tìm kiếm theo tên, danh mục, thương hiệu, mức giá |
| FR-U009 | Xem chi tiết bài đăng | Xem hình ảnh, mô tả, tình trạng, giá, thông tin người bán |
| FR-U010 | Xem bài đăng gợi ý | Hệ thống gợi ý bài đăng dựa trên lịch sử xem, tìm kiếm và thích của người dùng |
| FR-U011 | Đặt hàng | Chọn sản phẩm, xác nhận thông tin người bán, chọn hình thức thanh toán, xác nhận đặt hàng |
| FR-U012 | Theo dõi đơn hàng | Theo dõi trạng thái đơn hàng đã đặt |
| FR-U013 | Liên hệ người bán (nhắn tin) | Nhắn tin real-time với người bán qua Socket.IO |
| FR-U014 | Gọi điện người bán | Thực hiện cuộc gọi thoại tích hợp với người bán |
| FR-U015 | Đánh giá bài đăng | Đánh giá sao và bình luận cho bài đăng sau giao dịch |
| FR-U016 | Đánh giá người bán | Cho điểm uy tín và nhận xét về người bán sau giao dịch |
| FR-U017 | Gửi khiếu nại | Gửi khiếu nại khi phát sinh tranh chấp với người bán |
| FR-U018 | Hủy đơn hàng | Hủy đơn hàng khi chưa được người bán xác nhận |

#### 3.2.3 Nhóm chức năng Bán hàng

| Mã yêu cầu | Tên yêu cầu | Mô tả chi tiết |
|------------|-------------|----------------|
| FR-U019 | Tạo bài đăng bán hàng | Tạo bài đăng với: tên sản phẩm, danh mục, thương hiệu, tình trạng, giá, mô tả, hình ảnh thực tế, giấy tờ liên quan |
| FR-U020 | Xem kết quả kiểm duyệt AI | Xem trạng thái kiểm duyệt: được duyệt, từ chối, gợi ý chỉnh sửa |
| FR-U021 | Chỉnh sửa bài đăng | Chỉnh sửa nội dung bài đăng sau khi nhận gợi ý từ AI |
| FR-U022 | Đăng lại bài đăng | Đăng lại bài đăng sau khi chỉnh sửa |
| FR-U023 | Quản lý bài đăng | Xem danh sách bài đăng, chỉnh sửa, ẩn, xóa |
| FR-U024 | Quản lý đơn hàng (người bán) | Xác nhận đơn hàng, cập nhật trạng thái giao hàng |
| FR-U025 | Liên hệ người mua (nhắn tin) | Nhắn tin real-time với người mua |
| FR-U026 | Gọi điện người mua | Thực hiện cuộc gọi thoại tích hợp với người mua |
| FR-U027 | Nhận thông báo đơn hàng | Nhận thông báo khi có đơn hàng mới |
| FR-U028 | Nhận thông báo tin nhắn | Nhận thông báo khi có tin nhắn mới |

#### 3.2.4 Nhóm chức năng Tương tác cộng đồng

| Mã yêu cầu | Tên yêu cầu | Mô tả chi tiết |
|------------|-------------|----------------|
| FR-U029 | Thích bài đăng | Thả reaction (thích, yêu thích, vui, …) cho bài đăng |
| FR-U030 | Bình luận bài đăng | Viết bình luận và trả lời bình luận trên bài đăng |
| FR-U031 | Lưu bài đăng | Lưu bài đăng yêu thích vào danh sách |
| FR-U032 | Theo dõi người dùng | Theo dõi (follow) các người bán khác |
| FR-U033 | Xem danh sách follow | Xem danh sách người đang theo dõi và người theo dõi |
| FR-U034 | Bỏ theo dõi | Hủy theo dõi người dùng |

#### 3.2.5 Nhóm chức năng chung

| Mã yêu cầu | Tên yêu cầu | Mô tả chi tiết |
|------------|-------------|----------------|
| FR-U035 | Xem lịch sử giao dịch mua | Xem danh sách các sản phẩm đã mua kèm trạng thái |
| FR-U036 | Xem lịch sử giao dịch bán | Xem danh sách các sản phẩm đã bán kèm trạng thái |
| FR-U037 | Quản lý thông báo | Xem, đánh dấu đã đọc, xóa thông báo |
| FR-U038 | Nhận thông báo đẩy | Nhận thông báo real-time về đơn hàng, tin nhắn, hoạt động |
| FR-U039 | Xem trang hồ sơ cá nhân | Xem hồ sơ công khai của bản thân |
| FR-U040 | Cập nhật ảnh đại diện | Thay đổi ảnh đại diện người dùng |

### 3.3 Yêu cầu đối với Quản trị viên (Admin)

| Mã yêu cầu | Tên yêu cầu | Mô tả chi tiết |
|------------|-------------|----------------|
| FR-A001 | Đăng nhập quản trị | Đăng nhập riêng vào trang quản trị với tài khoản admin |
| FR-A002 | Đăng xuất quản trị | Kết thúc phiên quản trị |
| FR-A003 | Quản lý người dùng — Xem | Xem danh sách tất cả người dùng trong hệ thống |
| FR-A004 | Quản lý người dùng — Khóa | Khóa tài khoản người dùng vi phạm |
| FR-A005 | Quản lý người dùng — Mở khóa | Mở khóa tài khoản đã bị khóa |
| FR-A006 | Quản lý người dùng — Xóa | Xóa tài khoản người dùng vi phạm nghiêm trọng |
| FR-A007 | Quản lý bài đăng — Xem | Xem danh sách tất cả bài đăng |
| FR-A008 | Quản lý bài đăng — Ẩn | Ẩn bài đăng vi phạm hoặc không phù hợp |
| FR-A009 | Quản lý bài đăng — Xóa | Xóa bài đăng vi phạm nghiêm trọng |
| FR-A010 | Quản lý bài đăng — Duyệt thủ công | Duyệt thủ công bài đăng bị AI từ chối hoặc chuyển về |
| FR-A011 | Xử lý khiếu nại — Xem | Xem danh sách khiếu nại từ người dùng |
| FR-A012 | Xử lý khiếu nại — Phản hồi | Phản hồi và giải quyết khiếu nại |
| FR-A013 | Xử lý khiếu nại — Đóng | Đóng khiếu nại sau khi đã giải quyết |
| FR-A014 | Xử lý tranh chấp | Xem chi tiết tranh chấp, đưa ra phán quyết |
| FR-A015 | Xem thống kê — Bài đăng | Xem số liệu bài đăng: tổng số, mới, vi phạm |
| FR-A016 | Xem thống kê — Người dùng | Xem số liệu người dùng: tổng số, mới, bị khóa |
| FR-A017 | Xem thống kê — Giao dịch | Xem số liệu giao dịch: tổng số, thành công, thất bại |
| FR-A018 | Xuất báo cáo | Xuất báo cáo hoạt động hệ thống theo khoảng thời gian (PDF/Excel) |
| FR-A019 | Quản lý danh mục | Thêm, sửa, xóa danh mục sản phẩm |
| FR-A020 | Quản lý thương hiệu | Thêm, sửa, xóa thương hiệu sản phẩm |
| FR-A021 | Quản lý bình luận — Xóa | Xóa bình luận vi phạm hoặc spam |
| FR-A022 | Gửi thông báo hệ thống | Gửi thông báo đến toàn bộ hoặc nhóm người dùng |
| FR-A023 | Xem log AI kiểm duyệt | Xem lịch sử kiểm duyệt tự động của AI |
| FR-A024 | Điều chỉnh cấu hình AI | Thay đổi ngưỡng, danh sách từ khóa cấm của AI |
| FR-A025 | Xem dashboard tổng quan | Dashboard tổng quan với biểu đồ thống kê |

### 3.4 Yêu cầu phi chức năng

| Mã yêu cầu | Tên yêu cầu | Mô tả |
|------------|-------------|--------|
| NFR-001 | Hiệu năng | Thời gian phản hồi trang chủ < 2 giây; tìm kiếm < 1 giây |
| NFR-002 | Bảo mật | Mật khẩu mã hóa bcrypt; JWT token có thời hạn; HTTPS bắt buộc |
| NFR-003 | Khả năng mở rộng | Hệ thống kiến trúc modular, dễ dàng thêm module mới |
| NFR-004 | Tính khả dụng | Hệ thống uptime > 99%; có cơ chế fallback khi AI moderation thất bại |
| NFR-005 | Tương thích | Giao diện responsive trên desktop, tablet, mobile |
| NFR-006 | Khả năng phục hồi | Backup database hàng ngày; log đầy đủ hoạt động |
| NFR-007 | Khả năng sử dụng | Giao diện trực quan, ngôn ngữ tiếng Việt, hướng dẫn sử dụng rõ ràng |
| NFR-008 | Đa ngôn ngữ | Giao diện hỗ trợ tiếng Việt (mặc định) |
| NFR-009 | Real-time | Nhắn tin và thông báo real-time với độ trễ < 500ms |
| NFR-010 | Quyền riêng tư | Dữ liệu cá nhân được bảo vệ theo quy định pháp luật Việt Nam |

---

## 4. Các chức năng của hệ thống

### 4.1 Biểu đồ Use-case tổng quan

```
                                    ┌─────────────────────────────┐
                                    │     HỆ THỐNG TECHcycle      │
                                    │                             │
  ┌──────────┐                      │  ┌─────────────────────┐   │
  │  KHÁCH   │──────────────────────│  │   Đăng nhập / Đăng  │   │
  │  (Guest) │                      │  │   ký / Quên mật khẩu│   │
  └──────────┘                      │  └─────────────────────┘   │
       │                            │                             │
       │  Xem, Tìm kiếm bài đăng    │  ┌─────────────────────┐   │
       │  Xem chi tiết, Hồ sơ ng bán│  │   Trang chủ / Tìm   │   │
       │                            │  │   kiếm / Gợi ý      │   │
       ▼                            │  └─────────────────────┘   │
  ┌─────────────────────────────────│────────────────────────────── │
  │         NGƯỜI DÙNG ĐÃ ĐĂNG NHẬP                              │ │
  │                                 │                              │ │
  │  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐  │ │
  │  │  🎯 CHỨC NĂNG   │  │  🎯 CHỨC NĂNG   │  │  🏠 CHỨC    │  │ │
  │  │     MUA HÀNG     │  │     BÁN HÀNG     │  │  NĂNG CHUNG  │  │ │
  │  └────────┬────────┘  └────────┬────────┘  └──────┬───────┘  │ │
  │           │                    │                   │          │ │
  └───────────┼────────────────────┼───────────────────┼──────────┘ │
              │                    │                   │           │
              ▼                    ▼                   ▼           │
       ┌──────────┐         ┌──────────────┐    ┌──────────────┐     │
       │ Xem, tìm, │         │ Tạo bài đăng │    │Hồ sơ, đổi mk,│     │
       │đặt hàng,  │         │ AI kiểm duyệt│    │ thông báo,  │     │
       │nhắn tin,  │         │ quản lý đơn  │    │ lịch sử GD,  │     │
       │đánh giá,  │         │ hàng, thông báo│   │ thông tin cá │     │
       │khiếu nại  │         │              │    │ nhân          │     │
       └──────────┘         └──────────────┘    └──────────────┘     │
                                    │                             │
  ┌──────────┐                      │  ┌─────────────────────┐   │
  │  ADMIN   │──────────────────────│  │   TRANG QUẢN TRỊ    │   │
  │          │                      │  │  Dashboard, Quản lý │   │
  │          │                      │  │  người dùng, bài đăng│  │
  └──────────┘                      │  │  khiếu nại, thống kê │   │
                                    │  │  cấu hình AI         │   │
                                    │  └─────────────────────┘   │
                                    │                             │
                                    │  ┌─────────────────────┐   │
                                    │  │     AI ENGINE        │   │
                                    │  │  Kiểm duyệt tự động │   │
                                    │  │  Phân tích nội dung  │   │
                                    │  └─────────────────────┘   │
                                    └─────────────────────────────┘
```

### 4.2 Chức năng mua hàng (dành cho Người dùng đã có tài khoản)

```
┌──────────────────────────────────────────────────────────┐
│               CHỨC NĂNG MUA HÀNG                          │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐             │
│  │ Đăng nhập│    │ Tìm kiếm │    │ Xem chi  │             │
│  │ & Đăng   │    │ theo tên,│    │ tiết bài │             │
│  │ xuất     │    │ danh mục,│    │ đăng     │             │
│  └────┬─────┘    │ thương   │    └────┬─────┘             │
│       │          │ hiệu,giá │         │                   │
│       │          └────┬─────┘         │                   │
│       │               │               │                   │
│       │    ┌──────────┴──────────┐    │                   │
│       │    │ Xem bài đăng gợi ý │    │                   │
│       │    │ (theo hành vi cá   │    │                   │
│       │    │  nhân)             │    │                   │
│       │    └──────────┬──────────┘    │                   │
│       │               │               │                   │
│       │               ▼               ▼                   │
│       │    ┌─────────────────────────────────┐            │
│       │    │      Đặt hàng & Thanh toán      │            │
│       │    └──────────────┬──────────────────┘            │
│       │                   │                                │
│       │    ┌──────────────┴──────────────┐                │
│       │    │                              │                │
│       │    ▼                              ▼                │
│       │ ┌──────────────┐      ┌─────────────────────┐       │
│       │ │ Liên hệ người│      │ Đánh giá & Khiếu nại│       │
│       │ │ bán (nhắn tin│      │ sau giao dịch       │       │
│       │ │ & gọi điện)  │      │                     │       │
│       │ └──────────────┘      └─────────────────────┘       │
│       │                                                   │
└───────┼───────────────────────────────────────────────────┘
        │
        ▼
  Theo dõi đơn hàng → Xem lịch sử mua hàng
```

**Luồng chức năng mua hàng:**

**Bước 1: Đăng nhập**
- Người dùng đăng nhập bằng email và mật khẩu
- Hệ thống xác thực và trả về JWT token
- Token được lưu trữ phía client và gửi kèm các request tiếp theo

**Bước 2: Duyệt và tìm kiếm sản phẩm**
- Người dùng xem trang chủ với danh sách bài đăng mới nhất
- Sử dụng thanh tìm kiếm với bộ lọc: tên sản phẩm, danh mục (laptop, điện thoại, tablet, phụ kiện), thương hiệu (Apple, Samsung, Sony, …), khoảng giá
- Hệ thống hiển thị kết quả phân trang (12 sản phẩm/trang)

**Bước 3: Xem chi tiết sản phẩm**
- Người dùng click vào bài đăng để xem chi tiết
- Hiển thị: hình ảnh sản phẩm (nhiều ảnh), mô tả, tình trạng (mới, cũ like new, cũ), giá, thông tin người bán (tên, điểm uy tín, số điện thoại), bình luận và đánh giá

**Bước 4: Gợi ý cá nhân hóa**
- Hệ thống phân tích lịch sử xem, tìm kiếm, thích của người dùng
- Trả về danh sách sản phẩm được gợi ý riêng cho từng người dùng
- Gợi ý cập nhật liên tục theo hành vi mới

**Bước 5: Đặt hàng**
- Người dùng chọn sản phẩm, xác nhận thông tin người bán
- Chọn hình thức thanh toán: COD (thanh toán khi nhận hàng), Chuyển khoản
- Xác nhận đặt hàng → Tạo order trong hệ thống

**Bước 6: Liên hệ người bán**
- Người dùng có thể nhắn tin real-time qua Socket.IO
- Thực hiện cuộc gọi thoại tích hợp trong hệ thống
- Tin nhắn và cuộc gọi được lưu lại trong lịch sử

**Bước 7: Đánh giá sau giao dịch**
- Sau khi nhận được hàng, người mua đánh giá bài đăng (1-5 sao)
- Đánh giá uy tín người bán (1-5 sao + nhận xét)
- Điểm uy tín người bán = trung bình cộng đánh giá từ người mua

**Bước 8: Khiếu nại**
- Người dùng gửi khiếu nại kèm mô tả, hình ảnh bằng chứng
- Admin tiếp nhận và xử lý khiếu nại
- Người dùng nhận thông báo về kết quả xử lý

### 4.3 Chức năng bán hàng (dành cho Người dùng đã có tài khoản)

```
┌──────────────────────────────────────────────────────────┐
│               CHỨC NĂNG BÁN HÀNG                          │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  ┌─────────────────────────┐                             │
│  │   Tạo bài đăng bán hàng  │                             │
│  │  - Tên sản phẩm          │                             │
│  │  - Danh mục, thương hiệu │                             │
│  │  - Tình trạng, giá       │                             │
│  │  - Mô tả chi tiết        │                             │
│  │  - Hình ảnh thực tế      │                             │
│  │  - Giấy tờ liên quan     │                             │
│  └──────────┬────────────────┘                             │
│             │                                             │
│             ▼                                             │
│  ┌─────────────────────────┐                             │
│  │    AI KIỂM DUYỆT         │                             │
│  │  ┌─────────┬─────────┐   │                             │
│  │  │ Duyệt ✅ │Từ chối ❌│   │                             │
│  │  │         │         │   │                             │
│  │  │ Gợi ý  │ Chuyển  │   │                             │
│  │  │ chỉnh   │ Admin 🔄 │   │                             │
│  │  │ sửa 📝  │         │   │                             │
│  │  └─────────┴─────────┘   │                             │
│  └──────────┬────────────────┘                             │
│             │                                             │
│             ▼                                             │
│  ┌─────────────────────────────────────────┐              │
│  │     Người đăng nhận kết quả              │              │
│  │  - Được duyệt: bài đăng hiển thị công   │              │
│  │  - Từ chối: xem lý do, chỉnh sửa        │              │
│  │  - Gợi ý: xem gợi ý, sửa theo hướng dẫn  │              │
│  └──────────┬────────────────────────────────┘              │
│             │                                             │
│     ┌───────┴──────────────────────────────────────┐        │
│     │                                               │        │
│     ▼                                               ▼        │
│  ┌─────────────────┐                    ┌─────────────────┐  │
│  │ Quản lý bài đăng │                    │ Quản lý đơn hàng │  │
│  │ - Chỉnh sửa      │                    │ - Xác nhận đơn  │  │
│  │ - Ẩn / Hiển thị  │                    │ - Cập nhật trạng │  │
│  │ - Xóa            │                    │   thái giao hàng│  │
│  │ - Xem thống kê   │                    │ - Hủy đơn       │  │
│  └─────────────────┘                    └─────────────────┘  │
│                                                          │
│  ┌──────────────────────────────────────────────────┐     │
│  │    Tương tác với người mua                       │     │
│  │  💬 Nhắn tin real-time    📞 Gọi điện tích hợp   │     │
│  │  🔔 Nhận thông báo đơn hàng mới / tin nhắn mới   │     │
│  └──────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────┘
```

**Luồng chức năng bán hàng:**

**Bước 1: Tạo bài đăng**
- Người dùng chọn "Đăng bán" từ menu hoặc trang cá nhân
- Điền thông tin sản phẩm:
  - Tên sản phẩm (bắt buộc, 10-200 ký tự)
  - Danh mục: chọn từ danh sách danh mục có sẵn (Laptop, Điện thoại, Tablet, Phụ kiện, Linh kiện,…)
  - Thương hiệu: chọn hoặc nhập tùy chỉnh
  - Tình trạng: Mới (100%), Như mới (90-99%), Cũ tốt (70-89%), Cũ (dưới 70%)
  - Giá bán: số tiền VND
  - Mô tả chi tiết: thông tin bổ sung, khuyết điểm (0-5000 ký tự)
  - Hình ảnh thực tế: tải lên 1-10 ảnh (định dạng jpg, png, webp, tối đa 5MB/ảnh)
  - Giấy tờ liên quan (tùy chọn): hóa đơn, phiếu bảo hành, giấy tờ mua bán

**Bước 2: Kiểm duyệt AI**
- Bài đăng được gửi đến AI Engine tự động
- AI phân tích:
  - Văn bản: phát hiện từ khóa cấm, nội dung nhạy cảm, spam, quảng cáo
  - Hình ảnh: phát hiện nội dung vi phạm, hình ảnh không liên quan
  - Mức độ vi phạm: None (duyệt), Low (gợi ý sửa), Medium (từ chối), High (chuyển Admin)
- Thời gian kiểm duyệt: < 5 giây

**Bước 3: Xem kết quả kiểm duyệt**
- Người đăng nhận thông báo về kết quả kiểm duyệt
- **Được duyệt:** bài đăng hiển thị công khai, thông báo thành công
- **Từ chối:** hiển thị lý do từ chối, người đăng có thể chỉnh sửa và đăng lại
- **Gợi ý chỉnh sửa:** hiển thị danh sách gợi ý cụ thể (ví dụ: "Gợi ý thêm hình ảnh thực tế", "Mô tả quá ngắn")
- **Chuyển Admin:** bài đăng chờ xử lý thủ công từ quản trị viên

**Bước 4: Quản lý bài đăng**
- Xem danh sách tất cả bài đăng của bản thân
- Thống kê: số lượt xem, lượt thích, lượt liên hệ, số đơn hàng
- Thao tác: chỉnh sửa, ẩn (tạm ngừng bán), hiển thị lại, xóa

**Bước 5: Quản lý đơn hàng**
- Khi có đơn hàng mới: thông báo real-time (bell icon + push notification)
- Xác nhận đơn hàng: chấp nhận hoặc từ chối với lý do
- Cập nhật trạng thái: Đang chuẩn bị → Đang giao → Đã giao → Hoàn thành
- Xem thông tin người mua (tên, số điện thoại, địa chỉ nhận hàng)

**Bước 6: Tương tác với người mua**
- Nhắn tin real-time: hỗ trợ tư vấn, trả lời câu hỏi về sản phẩm
- Gọi điện tích hợp: gọi trực tiếp trong hệ thống để trao đổi nhanh

### 4.4 Chức năng quản trị (dành cho Admin)

```
┌──────────────────────────────────────────────────────────┐
│              TRANG QUẢN TRỊ ADMIN                         │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                │
│  │ Dashboard │  │  Quản lý  │  │  Quản lý  │                │
│  │  Tổng    │  │  Người    │  │  Bài      │                │
│  │  quan    │  │  dùng    │  │  đăng    │                │
│  │  (Biểu   │  │          │  │          │                │
│  │   đồ)    │  │Xem/Khóa/ │  │Xem/Ẩn/   │                │
│  │          │  │Xóa       │  │Xóa/Duyệt │                │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘                │
│       │             │             │                       │
│       │             ▼             ▼                       │
│       │    ┌──────────────────────────────────┐          │
│       │    │     Quản lý Khiếu nại &          │          │
│       │    │     Tranh chấp                   │          │
│       │    │  Xem → Phản hồi → Đóng           │          │
│       │    └──────────────────────────────────┘          │
│       │                                                   │
│       ▼                                                   │
│  ┌──────────────────────────────────────────┐            │
│  │        Quản lý hệ thống                  │            │
│  │  ┌────────┐ ┌────────┐ ┌────────┐       │            │
│  │  │Danh mục│ │Thương  │ │ Cấu    │       │            │
│  │  │&Loại   │ │hiệu   │ │hình AI │       │            │
│  │  │sản phẩm│ │       │ │Kiểm    │       │            │
│  │  │        │ │       │ │duyệt  │       │            │
│  │  └────────┘ └────────┘ └────────┘       │            │
│  │  ┌────────┐ ┌────────┐                   │            │
│  │  │ Bình   │ │ Thông  │                   │            │
│  │  │ luận   │ │ báo    │                   │            │
│  │  │(Xóa)  │ │hệ thống│                   │            │
│  │  └────────┘ └────────┘                   │            │
│  └──────────────────────────────────────────┘            │
│                                                           │
│  ┌──────────────────────────────────────────┐            │
│  │       Báo cáo & Thống kê                  │            │
│  │  - Số lượng bài đăng (mới/vi phạm)       │            │
│  │  - Người dùng mới / bị khóa              │            │
│  │  - Giao dịch thành công / thất bại        │            │
│  │  - Xuất báo cáo PDF/Excel                 │            │
│  └──────────────────────────────────────────┘            │
└──────────────────────────────────────────────────────────┘
```

**Luồng chức năng quản trị:**

**Bước 1: Đăng nhập trang quản trị**
- Admin đăng nhập tại `/admin` với tài khoản có vai trò `admin` hoặc `administrator`
- Xác thực riêng với mật khẩu cấp cao hơn tài khoản người dùng thông thường

**Bước 2: Dashboard tổng quan**
- Biểu đồ đường: số bài đăng theo thời gian (7 ngày / 30 ngày)
- Biểu đồ cột: người dùng mới theo thời gian
- Biểu đồ tròn: tỷ lệ bài đăng (duyệt / từ chối / chờ)
- Thẻ số: tổng số người dùng, bài đăng, giao dịch trong ngày
- Danh sách hoạt động gần đây: bài đăng mới, khiếu nại mới, người dùng mới

**Bước 3: Quản lý người dùng**
- Bảng danh sách người dùng: tên, email, ngày đăng ký, điểm uy tín, trạng thái (active / locked)
- Thao tác: xem chi tiết, khóa tài khoản, mở khóa, xóa
- Lọc theo trạng thái, vai trò, ngày đăng ký
- Tìm kiếm theo tên, email

**Bước 4: Quản lý bài đăng**
- Bảng danh sách bài đăng: tiêu đề, người đăng, danh mục, giá, trạng thái duyệt, ngày đăng
- Trạng thái duyệt: `pending` (chờ), `approved` (duyệt), `rejected` (từ chối), `suggested` (gợi ý sửa)
- Thao tác: xem chi tiết, ẩn, xóa, duyệt thủ công (cho bài bị từ chối hoặc chuyển về)
- Lọc theo trạng thái, danh mục, người đăng, khoảng ngày

**Bước 5: Xử lý khiếu nại và tranh chấp**
- Danh sách khiếu nại: mã khiếu nại, người gửi, người bị, nội dung, trạng thái
- Trạng thái: `pending` (chờ), `processing` (đang xử lý), `resolved` (đã giải quyết), `closed` (đóng)
- Chi tiết tranh chấp: xem lịch sử tin nhắn, hình ảnh bằng chứng, quyết định của admin
- Phản hồi khiếu nại: gửi tin nhắn phản hồi đến người khiếu nại

**Bước 6: Quản lý cấu hình AI**
- Xem lịch sử kiểm duyệt: thời gian, bài đăng, kết quả AI, lý do
- Thống kê độ chính xác: tỷ lệ duyệt/từ chối đúng của AI
- Điều chỉnh: ngưỡng phát hiện, danh sách từ khóa cấm, ngưỡng tự động duyệt
- Override thủ công: duyệt hoặc từ chối bài đăng mà AI không xử lý chính xác

**Bước 7: Quản lý danh mục và thương hiệu**
- CRUD danh mục sản phẩm (Laptop, Điện thoại,…)
- CRUD thương hiệu (Apple, Samsung, Sony,…)
- Gán thương hiệu vào danh mục

**Bước 8: Thống kê và xuất báo cáo**
- Báo cáo theo ngày / tuần / tháng / tùy chọn
- Nội dung: số bài đăng, người dùng mới, giao dịch, khiếu nại, vi phạm
- Định dạng: xuất PDF hoặc Excel

### 4.5 Chức năng chung (dành cho Người dùng đã đăng nhập)

```
┌──────────────────────────────────────────────────────────┐
│              CHỨC NĂNG CHUNG                               │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────────────────────────────────────────────┐     │
│  │  👤 Quản lý thông tin cá nhân                    │     │
│  │  - Họ tên, số điện thoại                        │     │
│  │  - Địa chỉ nhận hàng (nhiều địa chỉ)           │     │
│  │  - Ảnh đại diện                                 │     │
│  │  - Đổi mật khẩu                                  │     │
│  │  - Xóa tài khoản                                 │     │
│  └──────────────────────────────────────────────────┘     │
│                                                           │
│  ┌──────────────────────────────────────────────────┐     │
│  │  📋 Lịch sử giao dịch                            │     │
│  │  ┌────────────────┐  ┌────────────────┐          │     │
│  │  │  Mua hàng       │  │  Bán hàng       │          │     │
│  │  │  - Đơn đã đặt   │  │  - Đơn đã nhận  │          │     │
│  │  │  - Đơn đã nhận  │  │  - Đơn đã giao  │          │     │
│  │  │  - Đơn đã hủy   │  │  - Đơn đã hủy   │          │     │
│  │  └────────────────┘  └────────────────┘          │     │
│  └──────────────────────────────────────────────────┘     │
│                                                           │
│  ┌──────────────────────────────────────────────────┐     │
│  │  🔔 Quản lý thông báo                            │     │
│  │  - Thông báo đơn hàng (đặt hàng, xác nhận, giao)│     │
│  │  - Thông báo tin nhắn                            │     │
│  │  - Thông báo bài đăng (duyệt, từ chối, gợi ý)   │     │
│  │  - Thông báo hệ thống (khuyến mãi, cập nhật)    │     │
│  │  - Đánh dấu đã đọc / Xóa thông báo              │     │
│  └──────────────────────────────────────────────────┘     │
│                                                           │
│  ┌──────────────────────────────────────────────────┐     │
│  │  ❤️ Tương tác cộng đồng                          │     │
│  │  - Thích bài đăng (reaction)                     │     │
│  │  - Bình luận / Trả lời bình luận                 │     │
│  │  - Lưu bài đăng yêu thích                        │     │
│  │  - Theo dõi người dùng                           │     │
│  │  - Xem danh sách follow                          │     │
│  └──────────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────────┘
```

### 4.6 Sơ đồ quan hệ giữa các chức năng

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Khách     │────▶│  Tài khoản  │◀────│  Đăng ký    │
│  (Guest)    │     │  (Auth)     │     │  & Đăng nhập│
└─────────────┘     └──────┬──────┘     └─────────────┘
       │                   │
       │ (xem, tìm kiếm)   │ (thành viên)
       ▼                   ▼
┌──────────────────────────────────────────────┐
│         NGƯỜI DÙNG ĐÃ ĐĂNG NHẬP              │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐    │
│  │ MUA HÀNG │ │ BÁN HÀNG │ │  CHUNG   │    │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘    │
│       │            │            │           │
│       ▼            ▼            ▼           │
│  ┌──────────────────────────────────┐       │
│  │      AI ENGINE KIỂM DUYỆT        │       │
│  │  (Phân tích văn bản & hình ảnh)  │       │
│  │  → Duyệt / Từ chối / Gợi ý sửa   │       │
│  └──────────────────────────────────┘       │
│                                              │
│  ┌──────────────────────────────────┐       │
│  │  TƯƠNG TÁC CỘNG ĐỒNG             │       │
│  │  (Like, Comment, Follow, Save)   │       │
│  └──────────────────────────────────┘       │
│                                              │
│  ┌──────────────────────────────────┐       │
│  │  NHẮN TIN & GỌI ĐIỆN (Socket.IO) │       │
│  └──────────────────────────────────┘       │
└──────────────────────┬──────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│          QUẢN TRỊ VIÊN (ADMIN)                │
│  Dashboard │ Người dùng │ Bài đăng │ Khiếu nại│
│  Thống kê  │ AI Config  │ Danh mục │ Báo cáo  │
└──────────────────────────────────────────────┘
```

---

## 5. Ma trận Truy vết (Requirement ↔ Use-Case)

| Mã yêu cầu | Tên yêu cầu | Use-case tương ứng | Tác nhân |
|------------|-------------|---------------------|----------|
| FR-G001 | Xem danh sách sản phẩm | UC-003 | Khách |
| FR-G002 | Tìm kiếm sản phẩm | UC-004 | Khách |
| FR-G003 | Xem chi tiết sản phẩm | UC-005 | Khách |
| FR-G004 | Xem hồ sơ người bán | UC-006 | Khách |
| FR-G005 | Đăng ký tài khoản | UC-001 | Khách |
| FR-G006 | Đăng nhập | UC-002 | Khách |
| FR-G007 | Quên mật khẩu | UC-007 | Khách |
| FR-U001 | Đăng nhập | UC-008 | Người dùng |
| FR-U002 | Đăng xuất | UC-008 | Người dùng |
| FR-U003 | Đổi mật khẩu | UC-010 | Người dùng |
| FR-U004 | Quên mật khẩu | UC-007 | Người dùng |
| FR-U005 | Cập nhật thông tin cá nhân | UC-009 | Người dùng |
| FR-U006 | Xóa tài khoản | UC-011 | Người dùng |
| FR-U007–017 | Mua hàng | UC-012, 013, 014, 015, 016, 017, 018 | Người dùng |
| FR-U019–028 | Bán hàng | UC-019–028 | Người dùng |
| FR-U029–034 | Tương tác cộng đồng | UC-029, 030, 031, 032, 033, 034 | Người dùng |
| FR-U035–040 | Chức năng chung | UC-031, 035–040 | Người dùng |
| FR-A001–025 | Quản trị | UC-034–046 | Admin |
| NFR-001–010 | Yêu cầu phi chức năng | Tất cả | Hệ thống |

---

## 6. Từ điển dữ liệu chính

| Tên thực thể | Mô tả | Các thuộc tính chính |
|---|---|---|
| **User** | Người dùng hệ thống | `_id, email, password, fullName, phone, avatar, role, trustScore, isActive, createdAt` |
| **Post** | Bài đăng sản phẩm | `_id, userId, title, categoryId, brandId, condition, price, description, images[], status, moderationResult, createdAt` |
| **Category** | Danh mục sản phẩm | `_id, name, slug, icon, isActive` |
| **Brand** | Thương hiệu | `_id, name, categoryId, logo` |
| **Order** | Đơn hàng | `_id, buyerId, postId, sellerId, status, paymentMethod, shippingAddress, totalPrice, createdAt` |
| **Conversation** | Cuộc trò chuyện | `_id, participants[], lastMessage, updatedAt` |
| **Message** | Tin nhắn | `_id, conversationId, senderId, content, type, createdAt` |
| **Comment** | Bình luận | `_id, postId, userId, content, parentId, createdAt` |
| **Reaction** | Reaction bài đăng | `_id, postId, userId, type` |
| **Follow** | Theo dõi người dùng | `_id, followerId, followingId` |
| **Save** | Lưu bài đăng | `_id, userId, postId` |
| **Report** | Khiếu nại | `_id, reporterId, reportedUserId, reportedPostId, reason, description, images[], status` |
| **Notification** | Thông báo | `_id, userId, type, content, isRead, data` |
| **ModerationLog** | Log kiểm duyệt AI | `_id, postId, result, reasons[], confidence, reviewedBy, createdAt` |
| **TrustScore** | Điểm uy tín | `_id, userId, score, totalRatings, updatedAt` |

---

## 7. Ràng buộc nghiệp vụ

| Mã | Tên ràng buộc | Mô tả |
|----|---------------|--------|
| BR-001 | Tuổi người dùng | Người dùng phải từ 16 tuổi trở lên để đăng ký |
| BR-002 | Số lượng bài đăng | Người dùng tối đa 20 bài đăng đang hoạt động |
| BR-003 | Hình ảnh bài đăng | Bài đăng bắt buộc có ít nhất 1 hình ảnh |
| BR-004 | Mức giá | Giá sản phẩm từ 1.000 VND đến 500.000.000 VND |
| BR-005 | Thời gian kiểm duyệt | AI kiểm duyệt trong vòng 5 giây; quá hạn thì chuyển Admin |
| BR-006 | Khóa tài khoản | Tài khoản bị khóa tự động sau 5 lần đăng nhập sai liên tiếp |
| BR-007 | Xóa bài đăng | Không cho xóa bài đăng đang có đơn hàng chưa hoàn thành |
| BR-008 | Rút tiền | Người bán rút tiền tối thiểu 50.000 VND sau khi giao dịch hoàn thành |
| BR-009 | Đánh giá | Người dùng chỉ đánh giá sau khi giao dịch được đánh dấu "Hoàn thành" |
| BR-010 | Khiếu nại | Chỉ được khiếu nại trong vòng 7 ngày kể từ ngày giao dịch hoàn thành |

---

> **Ghi chú:** Tài liệu này được sử dụng cho đề tài tốt nghiệp "Xây dựng hệ thống mua bán và trao đổi sản phẩm công nghệ cũ TechCycle". Các yêu cầu và chức năng sẽ được cập nhật trong quá trình phát triển dựa trên phản hồi của người dùng và quyết định của giảng viên hướng dẫn.
