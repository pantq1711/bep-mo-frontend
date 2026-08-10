# Cloudinary setup cho Bếp Mở frontend

Frontend upload file trực tiếp lên Cloudinary bằng **unsigned upload preset**. Backend không giữ
Cloudinary API secret và chỉ lưu `secure_url`, `public_id` cùng metadata sau khi upload thành công.

## 1. Tạo unsigned upload preset

Trong Cloudinary Console, vào phần **Upload presets** và tạo một preset mới:

- Signing mode: **Unsigned**.
- Tên gợi ý: `bep_mo_unsigned`.
- Folder/asset folder gợi ý: `bep-mo`.
- Chỉ cho phép các định dạng cần cho demo, ví dụ ảnh `jpg,jpeg,png,webp` và video `mp4,webm,mov`.
- Đặt giới hạn dung lượng file phù hợp với tài khoản/demo để giảm nguy cơ lạm dụng preset public.
- Không cho client tự chỉ định `public_id` nếu không cần.

Preset unsigned có thể bị nhìn thấy trong bundle frontend, vì vậy các giới hạn định dạng/dung lượng
nên được cấu hình ngay trên preset.

## 2. Cấu hình frontend

Copy file mẫu:

```bash
cp .env.example .env
```

Sau đó điền:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_CLOUDINARY_CLOUD_NAME=<cloud-name-cua-ban>
VITE_CLOUDINARY_UPLOAD_PRESET=bep_mo_unsigned
```

**Không đưa `api_secret` vào `.env` của frontend.** Luồng unsigned này không cần API key/API secret.

## 3. Kiểm tra nhanh

```bash
npm install
npm run dev
```

- Dashboard > Video minh bạch: chọn video <= 60 giây và bấm **Đăng video**.
- Dashboard > Bằng chứng gần đây: chọn loại proof; UI tự giới hạn file picker thành ảnh hoặc video
  tương ứng, upload Cloudinary rồi mới POST metadata về backend.
- Nếu Cloudinary upload xong nhưng backend lưu metadata thất bại, form giữ lại metadata asset để
  bấm **Đăng** lần nữa mà không upload trùng file.

## Known limitation của MVP

Nếu file đã upload lên Cloudinary nhưng metadata cuối cùng không bao giờ lưu được vào backend, asset
có thể trở thành orphan file trên Cloudinary. Việc cleanup/destroy asset cần request có xác thực và
không được thực hiện bằng API secret trong browser.
