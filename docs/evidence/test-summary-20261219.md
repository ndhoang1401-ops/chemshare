# Tổng hợp bằng chứng kiểm thử (20261219)

- Thời điểm chạy: `2026-12-19T12:56:58.803Z`
- Commit: `982acf4a48c220f70a20a1afd0e991ae0f41c29c`
- Môi trường: Node `v26.12.1`, OS `win32 10.0.26300 (x64)`
- Nguyên tắc: Mọi số liệu bên dưới được trích trực tiếp từ đầu ra lệnh thật. Không ghi connection string hay secrets.

## Tóm tắt nhanh

| Hạng mục | Lệnh | Trạng thái | Pass | Fail | Skip |
|---|---|---|---:|---:|---:|
| Lint | `npm run lint` | PASS | — | — | — |
| Unit test | `npm run test:unit` | PASS | 31 | 0 | 0 |
| E2E Playwright | `npm run test:e2e` | CHƯA CHẠY | [xem mục dưới] | [xem mục dưới] | [xem mục dưới] |
| Build | `npm run build` | PASS | — | — | — |

## Chi tiết từng lệnh

### ESLint

- Lệnh: `npm run lint`
- Mã thoát: `0` (9883 ms)

### Unit Tests

- Lệnh: `npm run test:unit`
- Mã thoát: `0` (1763 ms)
- Kết quả: total **31**, pass **31**, fail **0**, skipped **0**

```text
> chemshare@0.1.0 test:unit
> tsx --test tests/support-ticket-token.test.ts tests/chemistry-tools.test.ts tests/password.test.ts tests/email-delivery.test.ts tests/rate-limit.test.ts tests/reward-eligibility.test.ts tests/document-access.test.ts tests/contribution-rewards.test.ts tests/quiz.test.ts tests/recommendations.test.ts tests/safety-features.test.ts tests/moderation-checklist.test.ts

✔ compound search matches standard English names and common names (25.0552ms)
✔ compound search still matches chemical formulas case-insensitively (6.5212ms)
✔ periodic table includes complete records for all 118 elements (2.8797ms)
✔ periodic reference data preserves known configurations and oxidation states (0.5905ms)
✔ molar-mass calculations use updated CIAAW-based atomic weights (3.9887ms)
✔ compound library names use English chemical nomenclature (0.6684ms)
✔ badges unlock only at their contribution thresholds (3.5388ms)
✔ approved documents are public (4.0053ms)
✔ only the owner and reviewers can view documents before approval (0.5042ms)
✔ hidden approved documents are not public but remain accessible to owners and reviewers (0.6979ms)
✔ email fallback exposes private content only in development (264.1519ms)
✔ uploadDocumentSchema requires sourceType, copyrightConfirmed, and conditional sourceDetail (9.0224ms)
✔ reviewDocumentSchema enforces 5-item checklist on APPROVED and note on REJECTED (4.2658ms)
✔ new hashes verify and reject a different password (366.2492ms)
✔ WASM verifier accepts existing native Argon2id hashes (142.6436ms)
✔ scores a quiz from the same question snapshot and returns explanations (3.2927ms)
✔ rejects missing answers and selections outside each question's options (0.4784ms)
✔ ignores client-supplied forwarding headers without trusted proxy config (79.5475ms)
✔ uses the platform-provided Vercel client address, not x-forwarded-for (1.3817ms)
✔ uses only a single configured trusted-proxy address (1.6632ms)
✔ ranks relevant material ahead of popularity-only fallback (3.5183ms)
✔ uses user category history and excludes recommendations after the limit (2.2113ms)
✔ only other regular members downloading approved documents count (2.0379ms)
✔ excludes pending documents, the uploader, and privileged roles (0.7146ms)
✔ chat 1-1 feature flag defaults to false and only enables on exact 'true' (1.3006ms)
✔ postgres rate limit flag defaults to false (0.2686ms)
✔ registration requires terms acceptance and parental/teacher consent (5.7911ms)
✔ content report schemas validate allowed reasons and actions (1.4244ms)
✔ valid support tracking token resolves its ticket and expiry (3.103ms)
✔ rejects altered, expired, malformed, and oversized tracking tokens (0.4557ms)
✔ support reply emails escape user-provided HTML (0.4204ms)
ℹ tests 31
ℹ suites 0
ℹ pass 31
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1033.6258
```

### E2E Playwright

- Trạng thái: **CHƯA CHẠY**
- Nguyên nhân: Thiếu biến môi trường `E2E_DATABASE_URL` (PostgreSQL local có tên chứa `test` hoặc `e2e`). Xem hướng dẫn cài đặt Windows tại `docs/evidence/test-setup-windows.md`.
- Kết quả pass/fail/skip: **[CẦN SỐ LIỆU THẬT]**

### Production Build

- Lệnh: `npm run build`
- Mã thoát: `0` (10749 ms)

```text
 page data using 11 workers ...
  Generating static pages using 11 workers (0/45) ...
  Generating static pages using 11 workers (11/45) 
  Generating static pages using 11 workers (22/45) 
  Generating static pages using 11 workers (33/45) 
✓ Generating static pages using 11 workers (45/45) in 505ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /admin
├ ƒ /admin/approvals
├ ƒ /admin/categories
├ ƒ /admin/documents
├ ƒ /admin/logs
├ ƒ /admin/reports
├ ƒ /admin/stats
├ ƒ /admin/support
├ ƒ /admin/support/[id]
├ ƒ /admin/users
├ ƒ /api/admin/categories
├ ƒ /api/admin/categories/[id]
├ ƒ /api/admin/documents/[id]
├ ƒ /api/admin/reports/[id]
├ ƒ /api/admin/support-tickets/[id]
├ ƒ /api/admin/users/[id]/active
├ ƒ /api/admin/users/[id]/role
├ ƒ /api/auth/[...nextauth]
├ ƒ /api/auth/register
├ ƒ /api/documents
├ ƒ /api/documents/[id]/download
├ ƒ /api/documents/[id]/quiz
├ ƒ /api/documents/[id]/quiz/manage
├ ƒ /api/documents/[id]/report
├ ƒ /api/documents/[id]/review
├ ƒ /api/files/[...key]
├ ƒ /api/health
├ ƒ /api/mailbox/contact-admin
├ ƒ /api/mailbox/messages
├ ƒ /api/mailbox/messages/[id]
├ ƒ /api/mailbox/password
├ ƒ /api/mailbox/session
├ ƒ /api/mailbox/support/[token]
├ ƒ /api/messages/conversations
├ ƒ /api/messages/conversations/[id]/messages
├ ƒ /api/messages/inbox
├ ƒ /api/messages/unread-count
├ ƒ /api/notifications/[id]/read
├ ƒ /api/notifications/read-all
├ ƒ /api/profile
├ ƒ /api/profile/change-password
├ ƒ /documents/[slug]
├ ƒ /login
├ ƒ /mail
├ ƒ /mail/contact-admin
├ ƒ /mail/login
├ ƒ /mail/setup
├ ƒ /mail/support/[token]
├ ○ /manifest.webmanifest
├ ƒ /members/[id]
├ ƒ /messages
├ ƒ /notifications
├ ƒ /privacy
├ ƒ /profile
├ ƒ /register
├ ƒ /search
├ ƒ /terms
├ ƒ /tools
├ ƒ /tools/concentration-converter
├ ƒ /tools/equation-balancer
├ ƒ /tools/formula-lookup
├ ƒ /tools/molar-mass
├ ƒ /tools/periodic-table
└ ƒ /upload


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```
