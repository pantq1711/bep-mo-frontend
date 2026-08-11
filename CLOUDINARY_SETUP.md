# Cloudinary signed upload cho Bếp Mở

Bếp Mở dùng **capability-based signed upload**: backend cấp một upload session ngắn hạn đã bind với
owner, restaurant và mục đích nghiệp vụ; browser upload file trực tiếp lên Cloudinary; sau đó backend
xác minh chữ ký phản hồi và lấy metadata gốc bằng Cloudinary Admin API trước khi publish record.
Spring Boot không stream file media.

## 1. Cấu hình backend

Không đặt Cloudinary API secret ở frontend. Cấu hình các biến môi trường backend:

```env
CLOUDINARY_CLOUD_NAME=<cloud-name>
CLOUDINARY_API_KEY=<api-key>
CLOUDINARY_API_SECRET=<api-secret>
MEDIA_UPLOAD_SESSION_TTL_SECONDS=600
```

`CLOUDINARY_UPLOAD_PRESET` là tùy chọn. Nếu dùng, preset phải ở **Signed** mode. Nên cấu hình allowlist
format/file-size phù hợp ngay tại Cloudinary để reject sớm, trong khi backend vẫn là lớp kiểm tra cuối:

- ảnh: tối đa 10 MiB; `jpg,jpeg,png,webp`;
- video: tối đa 100 MiB; `mp4,webm,mov`; duration tối đa 60 giây.

## 2. Frontend

Frontend chỉ cần API base URL:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

Không còn `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`, và tuyệt đối không có API secret.
Thông tin cần cho upload (`uploadUrl`, `apiKey`, `timestamp`, `signature`, `publicId`) đến từ upload session.

## 3. Luồng runtime

1. Frontend gọi `POST /api/v1/media/upload-sessions`.
2. Backend xác thực owner/restaurant, bind purpose/type, sinh `publicId`, lưu session `ISSUED` và ký params.
3. Browser POST file trực tiếp tới `uploadUrl` Cloudinary.
4. Frontend giữ `uploadSessionId + version + responseSignature` từ phản hồi Cloudinary.
5. Frontend finalize bằng endpoint nghiệp vụ hiện có:
   - `POST /api/v1/restaurants/{id}/videos`, hoặc
   - `POST /api/v1/restaurants/{id}/recent-proofs`.
6. Backend verify response signature, gọi Admin API lấy metadata gốc và validate policy **trước transaction**.
7. Transaction ngắn lock/recheck session, tạo resource, chuyển `VALIDATED -> CONSUMED`, rồi commit.

Nếu Cloudinary đã upload thành công nhưng Admin API/backend tạm lỗi, UI giữ session + response và lần bấm
lại chỉ retry finalization. Nếu request đầu đã commit nhưng HTTP response bị mất, retry cùng session trả
record cũ nhờ `media_upload_session_id` unique, không gọi Admin API lần nữa.

## Known limitation của MVP

Asset đã upload nhưng session bị bỏ dở/reject/expire có thể trở thành orphan trên Cloudinary. Webhook và
orphan reconciliation/cleanup không nằm trên critical path demo và là hướng mở rộng sau.
