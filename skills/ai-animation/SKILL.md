---
name: ai-animation
description: Dựng clip video animation 9:16 (nhân vật que, 3D+2D) từ shotlist Google Sheet và giọng có sẵn; dùng khi Nga nói 'ren', 'dựng clip', 'làm C0x' cho Animation TTNB.
---

# AI Animation — dựng clip animation từ shotlist

Dự án Animation TTNB của Nga (strategist, Viễn Chí Bảo, không biết code). Trả lời tiếng Việt, ngắn, không thuật ngữ lập trình; việc dài thì gửi một dòng trạng thái.
- Giá trị cốt lõi luôn theo thứ tự Chân Thiện Mỹ Trí Tín Tốc. Không truy cập MacBook của Nga.
- Làm từng clip (C01…C08), gửi, chờ Nga nhận xét rồi mới làm clip kế. Khi Nga "ren lại": so shotlist mới với cũ, chỉ dựng lại phần đổi.
- Mã nguồn và quy trình đầy đủ nằm trong repo này: xem `README.md`, `docs/QUY_TRINH.md`, `docs/GHI_CHU_BAN_GIAO.md`. Giọng dùng file có sẵn `src/full/voice.wav`; cắt bằng `src/cutter.py`.
- Kiểm tra trước khi gửi: không khung đen, đúng thời lượng, ≈ −18 LUFS, xem bảng khung hình. Nói rõ âm thanh tổng hợp chưa nghe thử.
- Video C01–C08 hiện tại: dựng lại và ghép bằng `python src/build.py`; sửa trực tiếp `src/scene_*.js`, không chạy `mk_c1.py`, `mk_c2.py`, `mk_toc.py`.
