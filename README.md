# Bếp Mở — Frontend (demo)

Frontend demo cho luồng **public** (khách xem hồ sơ quán) và **auth** (chủ quán đăng ký/đăng nhập).
Theo đúng phạm vi Tuần 7 của đề cương — chưa có màn hình quản lý cho owner (Tuần 8).

## Stack

React 19 + Vite, react-router-dom, axios. Không dùng UI framework ngoài — CSS thuần theo token system riêng.

## Chạy thử

1. Cài dependency:
   ```bash
   npm install
   ```

2. Copy `.env.example` thành `.env`, chỉnh nếu backend không chạy ở `localhost:8080`:
   ```bash
   cp .env.example .env
   ```

3. Đảm bảo backend (`bep-mo-backend`) đang chạy — cần Postgres + Redis (`docker-compose up -d`)
   rồi `mvn spring-boot:run`, hoặc `docker-compose up` toàn bộ nếu dùng Dockerfile đã có.

4. Chạy dev server:
   ```bash
   npm run dev
   ```
   Mặc định mở ở `http://localhost:5173`.

5. Build production thử:
   ```bash
   npm run build
   ```

## Cấu trúc

```
src/
├── api/            # gọi backend: client.js (axios + auto-refresh token), auth.js, restaurants.js, jwt.js
├── context/        # AuthContext — trạng thái đăng nhập, silent refresh lúc mở lại app
├── components/     # Navbar, TransparencyStamp, RestaurantCard, DishRow, VideoTile, SourceChip, ProofEntry
├── pages/          # HomePage, RestaurantProfilePage, LoginPage, RegisterPage
└── styles/tokens.css  # bảng màu/typography riêng
```

## Ghi chú kỹ thuật

- Access token giữ trong memory (mất khi F5) — refresh token lưu `localStorage`, tự động xin
  access token mới lúc app khởi động lại. Đánh đổi chấp nhận được cho demo; nếu cần bảo mật
  cao hơn thì chuyển sang refresh token qua httpOnly cookie (cần backend hỗ trợ, hiện chưa có).
- JWT được decode ở client (`api/jwt.js`) chỉ để lấy `email`/`role` cho UI — **không** dùng để
  quyết định quyền truy cập, quyền thật vẫn do backend enforce qua Spring Security.
- Chưa test với backend thật chạy song song (môi trường viết code này không có Docker/Maven) —
  cần tự chạy thử `npm run dev` + backend thật trước khi coi Tuần 7 là hoàn thành.
- Nếu quán chưa có ingredient source / video / recent proof nào, trang hồ sơ hiện thông báo
  trống — đã test logic này bằng mắt (build sạch), chưa test với data thật từ backend.
