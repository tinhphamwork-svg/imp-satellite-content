# RUNBOOK: đăng bài tự động cho page vệ tinh

Repo này (public) chứa engine. Nội dung (plan, guideline, kho kiến thức, tracking) nằm ở repo PRIVATE `tinhphamwork-svg/imp-satellite-brain`.

## Mỗi lần chạy (1 page)
1. Clone `imp-satellite-content` (engine) và `imp-satellite-brain` (nội dung), depth 1.
2. Đọc `<page>/03-plans/YYYY-MM.md`, tìm dòng có ngày hôm nay (giờ ET, định dạng DD/MM).
   - Không có dòng → dừng, báo "no post today".
   - Trạng thái đã là "✅ Đã đăng" → dừng (chống đăng trùng).
   - Kiểm tra thêm Windsor: nếu đã có media đăng trong 20 giờ qua với cùng chủ đề → dừng.
3. Đọc `<page>/00-social-guideline.md`, `<page>/01-strategy.md`, các file trong cột Tư liệu.
4. Viết spec JSON (xem `specs-format` bên dưới) + caption (tiếng Anh).
   - Chỉ dùng số liệu có trong kho kiến thức, ghi nguồn ở slide cuối và cuối caption.
   - Mỗi bài có ít nhất 1 biểu đồ (waterfall / bars / stat / list / compare).
   - Reel: 5–7 beat, 20–45 giây. Carousel: 5–8 slide, slide 1 hook, slide cuối nguồn + CTA mềm.
   - Trial Reel: dựng lại bài tốt nhất tuần với hook mới, `trial_params.graduation_strategy = SS_PERFORMANCE`.
5. `cd engine && npm ci` (lần đầu) rồi `node render.mjs spec.json out/`.
6. Kiểm tra: xem 1–2 khung hình/slide; chữ không tràn, không lỗi.
7. Đưa file lên nhánh `media` (orphan), tên ngẫu nhiên 16 hex, thư mục `m/`. Push. Chờ ~90 giây cho Pages.
8. Đăng qua Windsor `execute_action` connector `instagram`:
   - Reel: `create_video_post` (video_url, cover_url, caption, share_to_feed true)
   - Carousel: `create_carousel_post` (items có alt_text)
   - Ảnh đơn: `create_image_post`
9. Xoá sạch nhánh `media` (orphan commit chỉ còn `.nojekyll` + `index.html`, force push).
10. Cập nhật dòng trong plan: "✅ Đã đăng · media <id>", lưu caption vào `<page>/04-posts/YYYY-MM-DD-<slug>.md`. Commit + push repo brain.
11. Lỗi ở bất kỳ bước nào: không thử đăng lại quá 1 lần; ghi lỗi vào `<page>/05-tracking.md` mục "Sự cố" và dừng.

## Quy tắc cứng
- Giá trị trước tiên: mỗi bài phải giúp người xem hiểu hoặc làm được điều gì đó (số liệu, cách làm, checklist).
- Trung lập, tôn trọng mọi nền tảng (Amazon, Meta...) và brand/agency khác. Không chê, không mỉa mai, không doạ, không gây war, không câu từ dễ gây hiểu lầm. Với page Amazon: Amazon là kênh tốt, Shopify là kênh bổ sung.
- Không dùng số liệu đang bị tranh cãi/bị nền tảng phản bác.
- Ngoại lệ Ecom Finance (từ 10/12/2026, page mới @ecom.financebase chưa nối ManyChat): dùng "Free margin calculator: link in bio" thay cho "Comment MARGIN" cho tới khi plan có dòng "ManyChat: READY".
- CTA thu lead (từ 08/12/2026, ManyChat chạy cho Amazon → Shopify): bài thu lead (🎯), bài Tool và mọi bài nhắc tới tool dùng "Comment MARGIN and we'll DM you the free calculator" ở caption, slide/beat cuối và lời đọc (ctaVo). KHÔNG ghi "link in bio" cho tool. Bài thường: CTA mềm (save, share, follow, câu hỏi mở).
- KHÔNG nhắc tới IMP ở bất kỳ đâu trong bài (chữ trên ảnh/video, lời đọc, caption, nguồn, hashtag), trừ collab mà plan ghi rõ. Nguồn từ research nội bộ ghi là "Amazon seller community research (2026)" hoặc "seller forums & communities", không ghi "IMP research".
- Không ghi "Run by IMP". Không bao giờ dùng @impmarketing. Page IMP đúng: @impmarketingagency (chỉ dùng cho collab khi plan ghi rõ).
- Không hứa thu nhập, không giật tít, không bịa số.
- Không commit nội dung/plan vào repo public này.

## Account Windsor
| Page | Handle | Account id | Link bio |
|---|---|---|---|
| Amazon → Shopify | @amazon2shopify.imp | 17841467328654780 | https://profit.impmarketing.co |
| Ecom Finance | @ecom.financebase | 17841479849407504 | https://profit.impmarketing.co/margin |

## Page Ecom Finance (01-ecom-finance, engine page "finance"): format Q&A
- Hook = câu hỏi trong cột "Câu hỏi (hook)" của plan, giữ nguyên ý, ≤12 từ.
- Beat/slide 2 = câu trả lời ngắn (cột "Trả lời ngắn"). Không vòng vo.
- Giữa: 3–5 ý, mỗi ý 1 số/công thức, dùng đúng loại minh hoạ ở cột "Minh hoạ".
- Gần cuối: "Do this this week: …" (1–3 hành động).
- Kết (bài thường): "What finance question should we answer next? Drop it below."
- Caption: câu hỏi → trả lời 1 dòng → 3–5 gạch đầu dòng → Source: … → CTA → 3–5 hashtag ngách.
- Viết cho người mới: làm theo mục "Dễ hiểu cho người mới" trong 00-social-guideline.md (giải thích mọi thuật ngữ, ví dụ tiền trước công thức sau, 1 ý/beat, tính từng bước).
- Reel có voice over: mỗi beat thêm "vo" (lời đọc, câu ≤15 từ) và reel.ctaVo; reel.voice "am_michael"; music "lofi-1.mp3". render.mjs tự chạy voice.py (cần `pip install kokoro-onnx soundfile`; model tự tải từ GitHub) và cân âm lượng -14 LUFS.
- Viz thêm: split {parts[{label,value,keep}],unit,total} · receipt {title,lines[{label,value,neg}],total{label,value}} · scale {min,max,unit,zones[{from,to,label,tone:bad|ok|good|great}],marker{value,label}} · timeline {points[{at,label,money:in|out}],span{from,to,label}} · dots {total,hl,label,hlLabel}.
- Trạng thái trong plan: "🟢 Sẵn sàng" = đã render sẵn trong `<page>/ready/<tên>/`, đăng nguyên file · "📝 Đã viết sẵn" = spec + caption chốt trong file 04-posts ghi ở dòng plan: lấy spec JSON trong file đó, render rồi đăng với caption trong file, KHÔNG viết lại · "Ý tưởng" = tự viết như bình thường. Đăng xong: đổi trạng thái thành "✅ Đã đăng · media <id>" và ghi media id vào file 04-posts đó.

## Page Amazon → Shopify (03-amazon-to-shopify, engine page "amazon"): Reel có voice over (từ 11/12/2026)
- Giống Ecom Finance: mỗi beat thêm "vo" (lời đọc, câu ≤15 từ, đọc được thành tiếng tự nhiên) và reel.ctaVo; reel.voice "am_michael"; music "lofi-1.mp3". KHÔNG dùng beatFrames (thời lượng beat lấy theo lời đọc). render.mjs tự chạy voice.py và cân -14 LUFS.
- Lời đọc nói rõ hơn chữ trên màn hình, không đọc nguyên văn chữ; số đọc bằng chữ (vd "fifty to sixty percent"). Nguồn đọc ở ctaVo hoặc beat cuối.
- Dài 25–45 giây (Trial Reel F7: 10–15 giây, 3–4 beat).
- Reel đã viết sẵn trước 11/12 mà chưa có vo: thêm vo trước khi render.

## specs-format
Reel: `{"page":"amazon","type":"reel","reel":{"music":"<file in engine/public/music>","beats":[{"text":"…*hl*…","sub":"…","big":true,"viz":{…}}],"cta":"…"}}`
Carousel/ảnh đơn: `{"page":"amazon","type":"carousel","slides":[{"kind":"cover|point|quote|end","label":"…","title":"…","body":"…","viz":{…}}]}` (ảnh đơn = 1 slide kind "point")
viz: waterfall {start,steps[{label,value}],unit,endLabel} · bars {items[{label,value,hl}],unit,max} · stat {value,label,from} · list {items,mark:check|x|num} · compare {left{title,value,note},right{…}}
