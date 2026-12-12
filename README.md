# Nghe Chép Tiếng Trung (听写)

Web luyện **nghe và chép lại câu tiếng Trung** theo cấp độ HSK 1–6. Ứng dụng chạy hoàn toàn trên trình duyệt, không cần cài đặt hay máy chủ.

## Chạy

- Mở trực tiếp `index.html` bằng Chrome, Edge hoặc Safari.
- Hoặc chạy máy chủ tĩnh: `python3 -m http.server 8000` rồi vào http://localhost:8000

Để nghe được, máy cần có **giọng đọc tiếng Trung**. Nếu chưa có, ứng dụng sẽ hiện hướng dẫn:

- **macOS:** Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng → Tiếng Trung (Tingting…)
- **Windows:** Settings → Time & Language → Speech → Add voices → Chinese (Simplified)

## Cách học

1. Chọn cấp độ rồi chọn bài. Câu được đọc tự động. Bạn có thể nghe lại, nghe chậm hoặc nghe từng vế (từ HSK 3).
2. Gõ lại câu bằng **chữ Hán** hoặc **pinyin**. Có thể gõ `ni3 hao3`, `nǐ hǎo` hoặc `ni hao`.
3. Bấm **Kiểm tra** (Enter). Màu sắc cho biết kết quả: xanh là đúng, cam là sai thanh, đỏ là thiếu hoặc sai.
4. Câu sai được đưa vào **Ôn tập**. Câu đó quay lại ngay hôm sau, rồi giãn dần thành 3 → 7 → 14 → 30 ngày (hệ Leitner).

| Cấp | Tốc độ | Nghĩa | Nghe từng vế |
|---|---|---|---|
| HSK 1–2 | ×0.7 / ×0.8 | hiện | – |
| HSK 3–6 | ×0.85 → ×1.0 | ẩn (có nút gợi ý) | có |

Gợi ý *Nghĩa* và *Số chữ* không bị trừ điểm. Nếu dùng gợi ý *Pinyin*, câu đó không được tính là đúng.

**Bài của tôi:** bạn có thể tự thêm câu, mỗi dòng theo dạng `汉字 | pinyin | nghĩa`.

## Cấu trúc

```
index.html        khung trang
css/style.css     giao diện (sáng/tối, mobile)
js/data.js        cấp độ + 26 bài / 184 câu (tự soạn)
js/pinyin.js      tách âm tiết pinyin, thanh điệu, đổi số → dấu
js/diff.js        so khớp LCS
js/grader.js      chấm chữ Hán / pinyin (chấp nhận thanh nhẹ, biến điệu 一/不)
js/store.js       lưu tiến độ + lịch ôn (localStorage)
js/tts.js         đọc bằng Web Speech API
js/app.js         router + các màn hình
tests/core.test.js  node --test tests/core.test.js
```

## Ghi chú

- **Nội dung:** toàn bộ câu do dự án tự soạn, không sao chép từ trang tham khảo.
- **Thư viện:** không dùng thư viện bên thứ ba, nên không có vấn đề giấy phép.
- **Quyền riêng tư:** tiến độ chỉ lưu trong `localStorage` của trình duyệt. Mặc định ứng dụng chỉ dùng giọng đọc cục bộ. Giọng online (vd. Google trên Chrome) phải tự bật trong Cài đặt; khi bật, câu cần đọc sẽ được gửi tới máy chủ của nhà cung cấp trình duyệt.
