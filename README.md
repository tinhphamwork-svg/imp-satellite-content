# imp-satellite-content

Engine render motion text (Reel 9:16, carousel 4:5) cho các page Instagram vệ tinh của IMP.

## Quy tắc bảo mật
- Repo public: chỉ chứa engine và file media sắp đăng. KHÔNG commit key, token, `.env`, dữ liệu khách hàng, plan, kho kiến thức, research.
- Nhánh `main`: engine. Nhánh `media`: file media tạm để Instagram tải về, Pages phục vụ từ nhánh này.
- Media được đẩy lên ngay trước khi đăng, tên file ngẫu nhiên, và nhánh `media` được xoá sạch lịch sử sau khi Instagram đã nhận file.

## Render
```
cd engine && npm ci
node render.mjs <spec.json> <outDir>
```

## Quy tắc caption
- Không ghi "Run by IMP" trong caption. Page chính của IMP là @impmarketingagency; tuyệt đối không dùng @impmarketing (tài khoản khác). Collab post dùng @impmarketingagency.
- Không gắn chữ "by IMP" trên ảnh/video.
- Tháng 12/2026: KHÔNG dùng CTA "Comment TỪ KHOÁ" (SHOPIFY/MARGIN/SCALE) trong caption hay slide cuối. CTA mềm: save, share, follow, câu hỏi mở; bài Tool có thể ghi "link in bio".
