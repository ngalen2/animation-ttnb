# Animation TTNB — bộ dựng video animation 6 giá trị cốt lõi

Video animation 9:16 (1080×1920, 24 fps), dài 5 phút 01 giây: HR phỏng vấn thầy trò Đường Tăng về 6 giá trị
Viễn Chí Bảo — **Chân, Thiện, Mỹ, Trí, Tín, Tốc**. Repo này dựng video từ shotlist và giọng đọc đến một
file MP4 đã ghép C01–C08. Bộ dựng: Playwright + three.js + canvas 2D, âm thanh bằng numpy, ghép bằng ffmpeg.

## Trạng thái
- C01–C08: có bản thử 1, chưa được duyệt, âm thanh chưa nghe thử.
- Shotlist mẫu chưa duyệt; hình một số đoạn chưa khớp hết shotlist.
- Chi tiết: `docs/GHI_CHU_BAN_GIAO.md`, quy trình: `docs/QUY_TRINH.md`, skill Claude: `skills/ai-animation/SKILL.md`.

## Cài một lần
1. Python 3 (khi cài trên Windows nhớ tick "Add Python to PATH")
2. Node.js (bản LTS)
3. ffmpeg, đã thêm vào PATH
4. Mở cửa sổ lệnh và chạy:

       pip install numpy scipy playwright
       python -m playwright install chromium

## Chạy
Vào thư mục `src` trước.
- Windows: bấm đúp `CHAY.bat`.
- Hoặc: `python build.py`

Kết quả: `output/C01-C08.mp4` và các bảng ảnh soát `output/soat18_*.jpg`.

| Lệnh | Dùng khi |
|---|---|
| `python build.py check` | Thử nhanh xem máy đã cài đủ chưa |
| `python build.py` | Dựng hết. Bị ngắt giữa chừng thì chạy lại, nó làm tiếp |
| `python build.py --fresh` | Sau khi sửa cảnh, nhân vật, shotlist hoặc giọng (xoá khung cũ) |
| `python build.py --jobs 1` | Máy yếu, hết bộ nhớ |

Dựng cả video trên máy 2 nhân không card đồ hoạ mất khoảng 1,5-2 giờ (ước tính); đừng cho máy ngủ.

## Quy trình từ đầu đến cuối
| Bước | Việc | Tự động? | File |
|---|---|---|---|
| 1 | Kịch bản, shotlist | Không, làm trên Google Sheet | `kich-ban/shotlist.csv`, `shotlist_v3.json` |
| 2 | Giọng đọc (HeyGen, giọng Minh, tốc độ 1.12) | Không, làm tay | `full/voice.wav`, `full/tts.json`, `kich-ban/loi-doc.txt` |
| 3 | Mốc thời gian | Có | `mk_c1_tl.py`, `mk_c2_tl.py`, `mk_rest_tl.py`, `cutter.py` |
| 4 | Âm thanh từng đoạn | Có | `audio_*.py`, `sfx/`, `full/sfx.flac` |
| 5 | Dựng hình | Có | `scene_*.js`, `render_*.py` |
| 6 | Ghép C01-C08 | Có | `join_full.py` |

Cảnh: C01 `scene_c1.js`, C02 `scene_c2.js`, C03-C06 và C08 `scene_rest.js` (+ `rest_block.js` chứa slide),
C07 `scene_toc.js`. Nhân vật: `chars_full.js`, `horse_full.js`, `hand.js`. Máy quay và hậu kỳ: `fx2.js`.

## Khi muốn đổi nội dung
- **Đổi hình** (không đổi lời): sửa `scene_*.js` rồi `python build.py --fresh`.
- **Đổi shotlist**: tải tab shotlist dạng CSV, chạy `python shotlist_from_csv.py file.csv`.
  Đổi mã shot hay thêm shot thì phải sửa cả file cảnh.
- **Đổi lời hoặc thu lại giọng**: thay `full/voice.wav` và `full/tts.json`
  (`duration` và `original_words`: danh sách `{text, start_time, end_time}` tính bằng giây).
  Lời phải khớp từng từ với bảng câu trong `mk_c1_tl.py`, `mk_c2_tl.py` và cột "Thoại" của shotlist;
  số từ đổi thì sửa vị trí bắt đầu trong `mk_c2_tl.py` (i=99) và `mk_rest_tl.py` (i=202).
  `full/tl.json` và bảng `SEG` trong `mk_rest_tl.py` gắn với bản giọng hiện tại, nên bước này cần người biết code hoặc AI làm giúp.
- **Làm video đề tài khác**: repo này không tự làm được. Phải viết cảnh và bảng mốc mới.

## Không chạy các file cũ này
`src/mk_c1.py`, `src/mk_c2.py`, `src/mk_scene6.py`, `src/mk_toc.py` sinh lại file cảnh theo bản cũ và sẽ
**ghi đè** `scene_c1.js`, `scene_c2.js`, `scene_toc.js` mới. Sửa trực tiếp các file `scene_*.js`.
Các file `demo*`, `sheet*`, `fix*`, `chars_*` khác là bản nháp cũ, `build.py` không dùng.
