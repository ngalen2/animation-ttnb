# Quy trình một clip
> Đoạn C01–C08 hiện tại dựng bằng `src/build.py`. Các bước dưới dùng khi viết một clip mới.
1. Đọc các dòng shot của clip trong shotlist; viết `mk_cX_tl.py` (copy từ `mk_c2_tl.py`) để lập mốc từ/beat/cắt giọng và cửa sổ từng shot (giờ cục bộ của clip).
2. Cắt giọng bằng `cutter.py`. Kiểm tra rms tại mép cắt ≤ 0.004, không cắt nào chồng cắt trước.
3. Viết `cX_block.js` (bối cảnh, slide 2D), `cX_shots.js` (cú máy, bảng `D2` cho shot 2D, tập `SLIDES`), `mk_cX.py`, `index_cX.html`, `render_cX.py`.
4. Viết `audio_cX.py` (copy từ `audio_c2.py`): nhạc theo shot, SFX theo shotlist, nhạc hạ khi có giọng.
5. Render ảnh thử → xem → sửa → render hết (nhiều lượt, mỗi lượt PORT khác, ~400–500 khung 3D mỗi lượt).
6. Ghép ffmpeg, chỉnh ~ −18 LUFS, kiểm tra: không khung đen, đúng thời lượng, xem bảng khung hình.
7. Gửi mp4, ghi chú những chỗ tự quyết và việc âm thanh chưa nghe thử.

## Camera
`[yaw°, dist, h, lx, ly, lz, fov]`, khoá theo `[[t, [...]], ...]` qua `addShot`. Hook của shot: `props`, `tint`, `over`, `zoom`, `shake`.

## Nhân vật
mood: flat, smug, happy, calm, shock, scared, cry, rage, grin, sparkle, worry, angry, yawn, up. emote: sweat, gloom, !, ?, lines, sparkle, vein, wind. hold: ring, ringbox, popring, paper, redfolder, book, stack, hammer… Tham số khác: sit, back, lean, tilt, look, talk, aL/aR/eL/eR.
