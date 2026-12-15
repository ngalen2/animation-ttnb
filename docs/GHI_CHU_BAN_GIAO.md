# Ghi chú bàn giao — Animation TTNB (cập nhật 2026-12-15)

## Mới nhất
- C01–C08 đã dựng và ghép thành bản thử 1 (5:01). Chưa duyệt, âm thanh chưa nghe thử.
- Dựng lại: `cd src` rồi `python build.py` (xem README). Không chạy `mk_c1.py`, `mk_c2.py`, `mk_toc.py`.
- Đã thử `build.py check` trên Linux; chưa dựng trọn bằng `build.py`, chưa thử trên Windows.
- Còn lại: nghe duyệt âm thanh, duyệt shotlist, chỉnh cảnh C03–C08 theo shotlist.

---

## Ghi chú cũ (2026-12-14, đã lỗi thời một phần)

Skill: /ai-animation (quy trình đầy đủ). Mã nguồn: thư mục v15 trong file zip này.

## Tiến độ
- Tốc (đoạn thử): xong, Nga chưa nhận xét 3 ghi chú (mây S083 to, S083A nửa dưới mờ, hồ sơ xanh S088 to).
- C01 Mở đầu: xong, bản 5 (giọng đã cắt sạch bằng cutter.py). Chưa copy được vào D:\k0 thái\traffic\Truyền thông\Agent\Final\Animation (cần Nga "Add folder" trên máy Windows).
- C02 Chân: bản thử 1 đã gửi (40,6 s), chờ Nga nhận xét.
- C03–C08 (Thiện, Mỹ, Trí, Tín…) chưa làm; làm sau khi Nga duyệt C02.

## File C02 trong v15
mk_c2_tl.py, mk_c2.py, c2_block.js, c2_shots.js, audio_c2.py, render_c2.py, sheetc2.py, index_c2.html, c2/tl.json.
Muốn dựng lại: python3 mk_c2.py, sau đó sed chèn bọc try cho window.frame (xem lệnh trong lịch sử) hoặc bỏ qua; render_c2.py frames 0 975 1 theo hai lượt; python3 audio_c2.py; ghép ffmpeg.

## Lưu ý
- Lọc mã shot bằng regex [ST]\d+[A-Z]? (có S019A…).
- Set mới phải đăng ký LOOK và FG.
- Không rm có dấu *.
- S005: giọng nói "công ty cũ", shotlist ghi "Thiên Cung" — cần giọng mới (HeyGen đã ngắt kết nối).
- Không truy cập MacBook của Nga.
