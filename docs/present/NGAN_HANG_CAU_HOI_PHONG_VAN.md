# Ngân hàng 60 câu hỏi phỏng vấn (theo tiêu chí 16–20)

> Mọi gợi ý trả lời chỉ dựa trên điều **đã làm thật trong mã nguồn**; với phần chưa đo thật, học sinh trả lời thẳng là đang chuẩn bị/chờ số liệu thật, **tuyệt đối không bịa số**.

## Nhóm 1: Định vị THCS & An toàn trẻ em (Câu 1–12)
1. **Vì sao em giới hạn website chỉ cho học sinh THCS?** — Vì phạm vi lớp 6–9 (trọng tâm Hóa 8–9) rõ ràng hơn, dễ kiểm duyệt chuyên môn và bảo đảm an toàn lứa tuổi hơn làm cho mọi cấp học.
2. **Tài liệu lớp 10–12 cũ xử lý thế nào, có xóa không?** — Em không xóa dữ liệu; em thêm cờ `is_public = false` để ẩn hoàn tác được khỏi trang công khai.
3. **Vì sao em tắt tính năng chat 1–1?** — Đối tượng là học sinh THCS (trẻ em). Chat 1–1 không có người giám sát có rủi ro tiếp xúc xấu. Em giữ code nhưng tắt mặc định qua `CHAT_ENABLED=false` (ẩn menu và API trả `403`).
4. **Khi nào mới được bật lại chat?** — Chỉ khi nhà trường duyệt quy trình giám sát, lọc từ khóa và có người xử lý vi phạm.
5. **Học sinh có bị lộ email không?** — Không. Trang hồ sơ công khai `/members/[id]` chỉ hiện tên hiển thị/biệt danh, ảnh đại diện, giới thiệu tự chọn và tài liệu đã duyệt.
6. **Vì sao cho phép dùng biệt danh?** — Để giảm lộ thông tin cá nhân của học sinh trên môi trường mạng.
7. **Form đăng ký hỏi thông tin gì về phụ huynh?** — Chỉ có ô tích cam kết đã có sự đồng ý của phụ huynh/giáo viên theo quy định nhà trường và lưu thời điểm tích (`parental_consent_confirmed_at`), không thu thêm số điện thoại hay CMND.
8. **Nếu học sinh phát hiện tài liệu có hại thì làm sao?** — Bấm nút **Báo cáo nội dung** trên trang tài liệu; Moderator/Admin xử lý tại `/admin/reports` và có thể tạm ẩn, báo lại người đăng.
9. **Trang điều khoản và quyền riêng tư đã hợp pháp chưa?** — Đó là bản dự thảo dễ hiểu cho dự án, đã ghi rõ "cần nhà trường/luật sư rà soát, chưa phải tư vấn pháp lý" và liệt kê văn bản cần đối chiếu như Nghị định 13/2023/NĐ-CP và Luật Trẻ em 2016.
10. **Tài liệu mô tả thí nghiệm nguy hiểm xử lý thế nào?** — Form đăng tải có cảnh báo ngay tại chỗ; kiểm duyệt viên bắt buộc kiểm tra tiêu chí (e) và **Từ chối ngay** nếu có chất độc/nổ hoặc thiếu cảnh báo an toàn.
11. **Vì sao đặt ảnh hướng dẫn sử dụng ngay đầu trang chủ?** — Để học sinh THCS nhìn thấy ngay cách tìm, tải và chia sẻ tài liệu trước khi thao tác, thay vì giấu link ở cuối trang.
12. **Vì sao không thu thêm ngày sinh/địa chỉ để kiểm tuổi?** — Để tuân thủ nguyên tắc tối thiểu hóa dữ liệu cá nhân cho trẻ em.

## Nhóm 2: Bản quyền & Kiểm duyệt (Câu 13–22)
13. **Em kiểm soát bản quyền tài liệu thế nào?** — Form đăng tải bắt buộc chọn nguồn (`Tự soạn` / `Nguồn có phép` / `Khác ghi rõ`) và tích cam kết quyền sử dụng; kiểm duyệt viên kiểm tra lại ở tiêu chí (a).
14. **Nếu 2 người đăng trùng 1 file thì sao?** — Server tính mã băm SHA-256 của nội dung file và hiển thị **cảnh báo trùng tệp** ngay trên màn hình duyệt để Moderator kiểm tra.
15. **Vì sao không chặn cứng file trùng SHA-256?** — Vì đôi khi giáo viên sửa mô tả/chuyên đề hoặc gửi lại file sau khi bị từ chối nhầm; cảnh báo giúp con người quyết định chính xác hơn.
16. **Kiểm duyệt viên bấm Phê duyệt ngay mà bỏ qua checklist được không?** — Không. Nút Phê duyệt bị khóa ở giao diện và API server cũng từ chối nếu thiếu bất kỳ mục nào trong 5 tiêu chí.
17. **Kết quả checklist lưu ở đâu?** — Lưu vào `reviews.checklist` và `activity_logs.metadata` để truy vết ai đã duyệt và đã tích những gì.
18. **Từ chối tài liệu có cần ghi lý do không?** — Bắt buộc tối thiểu 5 ký tự, gửi thông báo lại cho người đăng để họ biết cách sửa.
19. **Ai đảm bảo nội dung hóa học chính xác?** — Phần mềm chỉ hỗ trợ quy trình; giáo viên/kiểm duyệt viên có chuyên môn mới là người kiểm tra và xác nhận tiêu chí (c).
20. **Vì sao bỏ câu khẳng định "100% an toàn, có nguồn gốc"?** — Vì không nên khẳng định tuyệt đối khi chưa có giáo viên duyệt thật trên quy mô lớn và chưa rà soát pháp lý xong.
21. **Nếu người dùng gửi file PDF quét ảnh có chữ thì SHA-256 phát hiện được sửa nhẹ không?** — Không. SHA-256 chỉ phát hiện file giống hệt từng byte; nếu sửa nội dung/metadata thì mã băm sẽ đổi. Đây là giới hạn em ghi nhận rõ.
22. **Giáo viên xem hướng dẫn kiểm duyệt ở đâu?** — Tại `docs/KIEM_DUYET_CHECKLIST.md`, viết ngắn gọn để in/gửi giáo viên.

## Nhóm 3: Lựa chọn công nghệ & Kiến trúc (Câu 23–34)
23. **Vì sao em chọn Next.js 16?** — Hỗ trợ cả giao diện React lẫn API backend trong một repo TypeScript, có server rendering và cache theo tag (`revalidateTag`).
24. **Vì sao dùng PostgreSQL + Prisma?** — Dữ liệu có quan hệ chặt (người dùng, tài liệu, lượt duyệt, báo cáo, nhật ký), cần giao dịch (transaction) khi duyệt/xử lý báo cáo và tìm kiếm full-text sẵn có.
25. **Vì sao chọn Neon / Cloudflare R2 trong thiết kế?** — Phù hợp chi phí nhỏ cho dự án học sinh và tách riêng file tài liệu (PDF/DOCX/PPTX) khỏi cơ sở dữ liệu.
26. **Tại sao em giữ cấu hình tên đề tài ở `project.config.json`?** — Để chỉ sửa một chỗ là đồng bộ tiêu đề, khẩu hiệu, mô tả và đối tượng trên giao diện, SEO và tài liệu.
27. **Tại sao dùng `fold_vn` thay vì extension `unaccent`?** — Hàm SQL `translate()` thuần là `IMMUTABLE` và không cần quyền superuser cài extension, nên chạy ổn định trên cả Neon lẫn PostgreSQL local.
28. **Tại sao gõ có dấu vẫn được ưu tiên hơn không dấu?** — Vì công thức xếp hạng nhân trọng số ×2 cho `search_vector` có dấu trước khi cộng điểm không dấu.
29. **Tại sao không dùng Redis cho rate limit?** — Để tránh thêm dịch vụ ngoài và chi phí; em đã viết sẵn store tùy chọn `rate_limit_buckets` trên PostgreSQL (`RATE_LIMIT_STORE=postgres`).
30. **Trang quản trị phân quyền ở những tầng nào?** — Tầng route (`proxy.ts`), tầng layout (`(admin)/layout.tsx`), và tầng API handler (`requireReviewer` / kiểm tra role trực tiếp).
31. **Làm sao đồng bộ số lượt xem/tải trên thẻ và trang chi tiết?** — Trang chi tiết lấy `viewCount` mới trả về sau lệnh `increment`, còn API tải xuống gọi `revalidateTag("documents", "max")` và `revalidateTag("search", "max")`.
32. **Công cụ Hóa học được viết bằng gì?** — Chạy hoàn toàn ở phía trình duyệt bằng TypeScript (`src/lib/chemistry/`), phản hồi tức thời không tốn truy vấn server.
33. **Bảng tuần hoàn có đủ 118 nguyên tố không?** — Có, và có unit test kiểm tra dữ liệu tham chiếu (`tests/chemistry-tools.test.ts`).
34. **Vì sao còn phần i18n EN chưa xong hết?** — Em ưu tiên hoàn thiện tiếng Việt đúng đối tượng THCS và các luồng an toàn trước; phần i18n EN đã hoàn thiện ở khung điều hướng/trang chủ và em ghi trung thực là mới xong một phần.

## Nhóm 4: Bảo mật & Kiểm thử (Câu 35–46)
35. **Mật khẩu được bảo vệ như thế nào?** — Băm bằng Argon2id (`src/lib/password.ts`), có unit test kiểm chứng hash và từ chối mật khẩu sai.
36. **Nếu kẻ xấu đổi file `.exe` thành `.pdf` để tải lên?** — `file-type` đọc magic bytes nội dung thật; không khớp PDF/DOCX/PPTX sẽ bị từ chối với HTTP `400`.
37. **Chống CSRF bằng cách nào?** — `src/lib/csrf.ts` kiểm tra header `Origin` (fallback `Referer`) khớp với `Host`/`X-Forwarded-Host` cho mọi request thay đổi dữ liệu.
38. **Chống dò mật khẩu đăng nhập ra sao?** — Rate limit ở `proxy.ts` cho `/api/auth/callback/credentials` (tối đa 8 lần / 5 phút).
39. **Rate limit in-memory có rủi ro gì trên serverless?** — Mỗi instance đếm riêng nên có thể vượt giới hạn khi chạy nhiều bản sao. Em đã ghi rõ giới hạn này và bổ sung tùy chọn PostgreSQL store.
40. **Đã làm penetration test chưa?** — Chưa. Em chỉ rà soát mã nguồn theo nhóm OWASP (`docs/evidence/security-checklist.md`) và không tuyên bố đã pentest.
41. **Security headers nào đang được bật?** — CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS (trừ CSP/XFO cho `/api/files` để iframe PDF hoạt động).
42. **Tại sao CSP vẫn còn `'unsafe-inline'`?** — Vì App Router chèn script hydration inline không có nonce; nếu tắt sẽ hỏng tương tác hoặc mất cache tĩnh. Em đã ghi rõ hạn chế này.
43. **Chống SQL injection bằng cách nào?** — Dùng Prisma ORM và `Prisma.sql` tham số hóa, không nối chuỗi trực tiếp.
44. **Tại sao tài liệu chờ duyệt trả `404` thay vì `403` trên trang chi tiết?** — Để không tiết lộ là tài liệu đó có tồn tại cho người không có quyền.
45. **Em đã chạy những bài test thật nào?** — `npm run lint`, `npm run test:unit` (32/32 pass sau NV7) và `npm run build` đạt. E2E Playwright đã viết nhưng chưa chạy do máy thiếu PostgreSQL local.
46. **Làm sao đảm bảo em không chạy nhầm lệnh test lên DB thật?** — `playwright.config.ts` chặn mọi URL không phải `localhost`/`127.0.0.1` hoặc tên DB không chứa `test`/`e2e`.

## Nhóm 5: Dữ liệu, So sánh, Phân công & Mở rộng (Câu 47–60)
47. **Số liệu trong báo cáo lấy từ đâu?** — Chỉ từ lệnh thật lưu trong `docs/evidence/`; phần chưa có (E2E, hiệu năng, khảo sát) đều ghi `[CẦN SỐ LIỆU THẬT]`.
48. **Kết quả tìm kiếm `16/33 → 31/33` có phải trên PostgreSQL thật không?** — Chưa. Đó là kết quả mô phỏng logic token trên 33 truy vấn thử; em ghi rõ cần chạy lại trên PostgreSQL local.
49. **Dữ liệu tài khoản "Quản trị viên Demo" được xử lý sao?** — Gắn cờ `is_sample = true` (không xóa), hiện nhãn **Tài liệu mẫu** và loại khỏi số liệu thống kê công bố.
50. **Khác biệt chính giữa Nguyên Tố và Google Drive/Zalo là gì?** — Có quy trình kiểm duyệt 5 mục tích hợp, khai báo bản quyền, cảnh báo SHA-256, tắt chat 1–1 mặc định và tích hợp 5 công cụ Hóa học THCS.
51. **Nếu em là giáo viên, điểm nào có thể chưa ổn nhất?** — Chưa có giáo viên Hóa thật dùng duyệt thử và chưa có phản hồi từ học sinh lớp 8–9 thật.
52. **Kế hoạch thí điểm của em như thế nào?** — 2–4 tuần với 1–2 lớp THCS, xin phép BGH và phụ huynh trước (`docs/pilot/`), đo 5 nhiệm vụ thao tác và khảo sát SUS rút gọn.
53. **Tại sao em dùng SUS rút gọn thay vì 10 câu gốc?** — Để học sinh THCS dễ đọc hiểu hơn và có thêm câu hỏi về an toàn/kiểm duyệt; em ghi rõ đây là bản rút gọn điều chỉnh.
54. **Nếu server hỏng DB thì khôi phục sao?** — Có `scripts/backup-postgres.mjs` và `docs/RUNBOOK_PHUC_HOI.md` (khôi phục sang DB rỗng mới, đối chiếu số dòng rồi mới chuyển). Diễn tập thực tế đang chờ cài `pg_dump`.
55. **Em đã đo chịu tải 100 người dùng chưa?** — Chưa. Đã viết sẵn `scripts/load-test.k6.js` nhưng máy chưa cài `k6` và DB local; số liệu để `[CẦN SỐ LIỆU THẬT]`.
56. **Hạn chế lớn nhất của dự án lúc này là gì?** — Thiếu dữ liệu thí điểm thật với học sinh/giáo viên và thiếu môi trường PostgreSQL local để chạy nốt E2E/backup/perf.
57. **Phần phân công công việc trong nhóm (nếu làm nhóm) thế nào?** — *(Học sinh tự điền đúng phân công thật của nhóm mình; không ghi vai trò giả.)*
58. **Nếu triển khai cho nhiều trường thì mở rộng ra sao?** — Thêm trường `school_id`, bật `RATE_LIMIT_STORE=postgres`, chuyển sang CSP nonce và bổ sung đội ngũ kiểm duyệt theo từng trường.
59. **Vì sao đóng băng tính năng mới trước kỳ thi?** — Để tập trung ổn định lõi dự thi, chạy bằng chứng thật và tránh phát sinh lỗi mới sát ngày thi.
60. **Điều em học được lớn nhất qua dự án này là gì?** — Cách xây dựng phần mềm có trách nhiệm với trẻ em, tôn trọng bản quyền, và trung thực với bằng chứng kiểm thử.
