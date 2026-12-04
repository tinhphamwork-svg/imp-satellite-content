# Nhạc nền kiểu SaaS / product film

*Tải 2026-11-19, lọc 16 bài; 2026-11-19 owner giữ 3 bài đang dùng trong film fee-roadmap, 13 bài còn lại đã chuyển vào Thùng rác (`~/.Trash/imp-music-saas-removed-2026-11-19/`). Nghe trong `_preview-all.mp3` (0:40, mỗi bài 14s từ giây 12, crossfade 1s, cùng mức âm lượng).*

**License:** Mixkit Free License (music), dùng thương mại, không cần ghi nguồn. https://mixkit.co/license/#musicFree

**Lọc thế nào:**
- Quét 228 bài trong 16 trang thể loại/tag của Mixkit: corporate, technology, electronica, pop, house, hip-hop, happy, positive, motivational, future...
- Bỏ các thể loại lệch tông B2B: thiếu nhi, country, folk, orchestral, film score, rock, trap, ambient.
- Còn 157 bài dài ≥ 60s, chạy `detect-beats.py` trên từng bài.
- Giữ bài có grid `good`, backbeat ≥ 0.5, không có đoạn tụt sâu trong 50s đầu, mở đầu không quá nhỏ (hoặc ghi rõ chỗ cần cắt).

Mỗi bài có file `.beats.json` đi kèm: copy cả 2 file vào `video/public/` + `beats.json` của film.

**Cột trong bảng:**
- **Intro**: độ to của 3 giây đầu so với trung vị của bài. Âm nhiều tức là đầu bài nhỏ, nên cắt bỏ đoạn đầu (`AUDIO_TRIM`).
- **Tụt**: đoạn nhỏ nhất (trung bình 4 giây) trong khoảng 3–50s, so với trung vị. Càng gần 0 càng đều.
- **Lift**: chỗ nhạc lên mạnh nhất. Đặt cú reveal chính của film vào đây.

| Nghe ở | File | Thể loại | Nghệ sĩ | BPM | Backbeat | Intro | Tụt | Lift | Dài | Hợp với |
|---|---|---|---|---|---|---|---|---|---|---|
| 0:00 | mixkit-699-pop-07 | Chillout | Grigoriy Nuzhny | 90 | 0.98 | −0.4 | −3.6 | 29.3s | 131s | **Đang dùng** (fee-roadmap v2). Êm, có lift rõ |
| 0:13 | mixkit-876-like-a-loop-machine | Hip Hop | Michael Ramirez C. | 105 | 1.00 | −3.3 | −3.7 | 8.0s | 129s | **Đang dùng** (fee-roadmap v3). Groove đều, không lift |
| 0:26 | mixkit-440-infinity | Corporate | Arulo | 112 | 1.00 | −2.9 | −1.7 | 77.1s | 103s | **Đang dùng** (fee-roadmap v4). Corporate/tech, hit mạnh ở 17.1s |

**Muốn thử bài khác:** cả 51 bài grid `good` đã đo nằm trong `_candidates.txt`, kèm ID Mixkit (13 bài đã bỏ nằm trong đó và trong Thùng rác). MP3 tải ở `https://assets.mixkit.co/music/<id>/<id>.mp3`.

## Bài owner tải (2026-11-19)

| File | Nguồn | BPM | Grid | Ghi chú |
|---|---|---|---|---|
| yt-uqBHe3j3p_E-saas-modern-corporate | YouTube uqBHe3j3p_E, tag artist "Alec Koff Label" | 124.9 | good, backbeat 0.67 | **Đang dùng** (fee-roadmap v5). Breakdown 77.5–85s, bùng lại 85.25s. **Chưa xác minh license**: kiểm tra điều khoản kênh trước khi chạy ads |
