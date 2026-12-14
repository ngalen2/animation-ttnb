# Animation TTNB — bộ dựng video animation 6 giá trị cốt lõi

Video animation 9:16 (1080×1920, 24 fps): HR phỏng vấn thầy trò Đường Tăng về 6 giá trị Viễn Chí Bảo — **Chân, Thiện, Mỹ, Trí, Tín, Tốc**.
Bộ dựng chạy bằng code: Playwright + three.js (3D, nhân vật que SVG) + canvas 2D cho slide, âm thanh tổng hợp bằng numpy, ghép bằng ffmpeg.

## Trạng thái
- Tốc (đoạn thử): xong, chờ nhận xét.
- C01 Mở đầu: bản 5.
- C02 Chân: bản thử 1.
- C03–C08: chưa làm.
Chi tiết: `docs/GHI_CHU_BAN_GIAO.md`, quy trình: `docs/QUY_TRINH.md`, skill Claude: `skills/ai-animation/SKILL.md`.

## Cài đặt
```bash
cd src
npm install                       # thư viện JS
pip install playwright numpy scipy pillow --break-system-packages
playwright install chromium
# cần ffmpeg có sẵn trong máy
```

## Dựng một clip (ví dụ C02)
```bash
cd src
python3 mk_c2_tl.py               # timeline giọng + mốc shot  -> c2/tl.json
python3 mk_c2.py                  # ghép scene_c2.js
PORT=8801 BUDGET=530 timeout 590 python3 render_c2.py frames 0 500 1    # lượt 1 (đổi PORT mỗi lượt)
PORT=8802 BUDGET=530 timeout 590 python3 render_c2.py frames 500 975 1  # lượt 2
python3 audio_c2.py               # nhạc + SFX + giọng -> c2/mix.wav
ffmpeg -framerate 24 -i frames_c2/%05d.jpg -i c2/mix.wav -af "volume=1.6dB,alimiter=limit=0.95" \
  -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -c:a aac -b:a 160k -t 40.6 C02.mp4
```
Xem thử vài khung: `python3 render_c2.py stills 1.2 3.5 6.2` rồi `python3 sheetc2.py`.

## Cấu trúc
- `src/scene6.js` + `chars_full.js` + `fx2.js`: lõi cảnh 3D, nhân vật, hậu kỳ.
- `src/cX_block.js`, `cX_shots.js`, `mk_cX.py`: bối cảnh/slide và cú máy từng clip (X = 1, 2; Tốc = `toc_*`).
- `src/cutter.py`: cắt giọng sạch theo khoảng lặng thật. **Đừng cắt theo mốc từ ± vài chục ms.**
- `src/full/voice.wav`, `tts.json`: giọng Minh có sẵn và mốc từng từ.
- `src/sfx/`: hiệu ứng âm thanh mẫu.
- Shotlist: Google Sheet `1CMxE51-JQZzBB6T-NmhPEt49Tza3y65F39xTICJU5QQ` (tab "KB1 ver 2" và "Shotlist_KB1 ver 2"); tải CSV về `src/shotlist_moi_nhat.csv` rồi chạy script `mk_cX_tl.py`.

## Lưu ý quan trọng
- Lọc mã shot bằng regex `[ST]\d+[A-Z]?` (có S019A, S083A…).
- Set 3D mới phải đăng ký `Object.assign(LOOK, {...})` và `FG[...]`.
- Cast key phải bắt đầu bằng loại hợp lệ (hr, dt, nk, bg, st, horse, client, groom, boss…).
- Giá trị cốt lõi luôn theo thứ tự Chân Thiện Mỹ Trí Tín Tốc.
- Dùng `FORCE=1` để render đè ảnh thử.
