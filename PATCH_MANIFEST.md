# Bếp Mở — Frontend signed-media refactor patch

## Baseline đã xác minh

- Archive: `bep-mo-frontend(4).rar`
- Branch/HEAD trong archive: `main @ d63178a`
- Archive có working-tree WIP từ trước, gồm preview video. Patch được tạo trực tiếp từ **archive baseline** để giữ nguyên WIP này.
- Không commit, không push.

## Thay đổi chính

- Bỏ unsigned-upload configuration ở frontend; không còn `VITE_CLOUDINARY_CLOUD_NAME` / `VITE_CLOUDINARY_UPLOAD_PRESET` / secret.
- Thêm `issueUploadSession()` gọi backend `POST /media/upload-sessions`.
- Browser upload trực tiếp tới `uploadUrl` do backend cấp bằng `api_key + timestamp + signature + public_id + overwrite (+ signed preset nếu có)`.
- Backend publish payload chỉ gửi `uploadSessionId + version + responseSignature` (`note` thêm cho proof).
- Sau Cloudinary success nhưng backend/network/5xx lỗi, UI giữ session + response và chỉ retry finalization; không upload lại file. Các lỗi terminal 403/404/409/422 mới bỏ session.
- Client UX check image 10 MiB; video 100 MiB và cố đọc duration <= 60 giây; backend/Cloudinary vẫn là enforcement thật.
- RecentProof hiển thị media thật bằng `<img>` hoặc `<video controls>` ở dashboard và public profile.
- Giữ phần video-preview WIP đã có sẵn trong archive.

## QA đã thực hiện

- Static QA: không còn unsigned env/config path trong source runtime.
- Static QA: `cloudinaryUrl/mediaUrl` còn lại chỉ là response/rendering fields, không còn là publish claims.
- `git diff --check`: không có whitespace error trong task files.
- `git apply --check`: được kiểm tra lại trên bản copy của chính archive baseline khi đóng gói.
- `npm run lint`: **CHƯA CHẠY ĐƯỢC** — uploaded `node_modules` thiếu `@oxlint/binding-linux-x64-gnu` (archive chứa Windows native binding).
- `npm run build`: **CHƯA CHẠY ĐƯỢC** — uploaded `node_modules` thiếu `@rolldown/binding-linux-x64-gnu`. Không có khẳng định lint/build pass.

## Known limitations / chưa verify runtime

- Chưa test browser E2E với Cloudinary credentials thật.
- Chưa test refresh/retry bằng real network failure/Cloudinary Admin API failure; semantics đã được implement và static-review.

## File thêm/sửa (10)

- `CLOUDINARY_SETUP.md`
- `src/api/cloudinary.js`
- `src/api/mediaUploads.js`
- `src/api/recentProofs.js`
- `src/api/videos.js`
- `src/components/ProofEntry.css`
- `src/components/ProofEntry.jsx`
- `src/pages/dashboard/DashboardProofsPage.css`
- `src/pages/dashboard/DashboardProofsPage.jsx`
- `src/pages/dashboard/DashboardVideosPage.jsx`

## Cách áp dụng

Từ root của đúng source archive `bep-mo-frontend(4).rar` đã giải nén:

```bash
git apply --check APPLY.patch
git apply APPLY.patch
```

Hoặc copy đè các file theo đúng đường dẫn trong ZIP.
