# Bếp Mở — Frontend post-review hotfix v2

## Baseline

Có 2 cách apply:

- `APPLY_FROM_SIGNED_MEDIA.patch`: dùng khi frontend **đã có signed-media refactor**.
- `APPLY_FROM_ORIGINAL_RAR.patch`: cumulative patch dùng trên baseline `bep-mo-frontend(4).rar` đã upload trong chat.

Không apply cả hai patch lên cùng một source.

## File thay đổi

1. `src/pages/RestaurantProfilePage.jsx`
2. `src/pages/RestaurantProfilePage.css`

## Fix — Public profile không fail toàn trang chỉ vì Transparency Score lỗi

Trước sửa, `RestaurantProfilePage` dùng một `Promise.all()` trong đó `getTransparencyScore()` là critical promise. Score endpoint lỗi sẽ đưa cả page sang trạng thái `Không tải được hồ sơ quán này.`.

Sau sửa:

- restaurant, dishes, videos, ingredient sources và recent proofs vẫn là dữ liệu core;
- riêng `getTransparencyScore(id)` có fallback `null`;
- khi score unavailable, page vẫn render bình thường;
- khu score hiển thị: `Điểm minh bạch tạm thời chưa khả dụng.`

Không che lỗi của 5 API core còn lại.

## QA đã thực hiện

- Giữ nguyên CRLF của source frontend gốc; không tạo diff toàn file do line-ending conversion.
- `git diff --check`: PASS.
- `git apply --check APPLY_FROM_SIGNED_MEDIA.patch`: PASS.
- Apply patch rồi so sánh output với work copy cuối: byte-for-byte PASS.
- `git apply --check APPLY_FROM_ORIGINAL_RAR.patch`: PASS trên baseline RAR gốc.

## QA chưa thể thực hiện trong environment này

Không chạy `npm run lint` / `npm run build` vì node_modules trong RAR trước đó là native dependency từ Windows và environment hiện không có Linux bindings tương ứng; Internet cũng không khả dụng để cài lại dependency.

Không claim frontend lint/build pass.
