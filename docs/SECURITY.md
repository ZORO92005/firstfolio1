# Security Architecture & Hardening

FirstFolio implements defense-in-depth security controls suitable for production deployment:

## Authentication & Sessions
- **Password hashing:** Native `node:crypto` `scrypt` (`N=16384, r=8, p=1`) with unique 16-byte random salt per user and constant-time comparison (`crypto.timingSafeEqual`).
- **Sessions:** Cryptographically random 32-byte opaque tokens hashed with SHA-256 + `SESSION_SECRET` pepper before storage in PostgreSQL (`Session` table).
- **Cookies:** `HttpOnly`, `SameSite=Lax`, `Secure` in production (`NODE_ENV=production`).
- **Account Suspension & Password Reset:** Immediately revokes all active `Session` rows for the user.
- **No default admin password:** The first admin account must be created explicitly via `npm run admin:create`.

## Authorization & Data Isolation
- Every customer API enforces ownership (`order.userId === session.user.id`).
- Internal admin notes, payment evidence files, and locked source code archives are stripped/blocked for customer requests.
- `/control-center` is unlinked publicly **and** protected server-side on every layout, page, and `/api/admin/**` route using `requireAdminSession()` / `requireApiAdmin()`.
- Public pages never leak secrets (`RAZORPAY_KEY_SECRET`, `SMTP_PASS`, `S3_SECRET_ACCESS_KEY`, `DATABASE_URL`, `SESSION_SECRET`).

## Payments & Launch Offer Integrity
- Payment amounts are derived **exclusively** on the server from the accepted `Quotation` row — never from client payloads.
- Razorpay signatures (`order_id|payment_id`) and webhooks (`x-razorpay-signature` over raw request text) are verified via HMAC-SHA256 + `crypto.timingSafeEqual`.
- Webhook verifies payment amount matches the stored DB record before finalizing.
- `CampaignBooking` uses `FOR UPDATE` row locking inside a `Serializable` transaction plus unique constraints to prevent race conditions exceeding 100 bookings.
- Duplicate verifications are idempotent.

## File Upload Safety
- Files are stored outside `public/` (in `./private-uploads` or private S3/R2 bucket) with randomized UUID keys.
- Validated by extension allowlist, MIME allowlist, file size limit, and **magic-byte binary signature verification** (PDF, PNG, JPEG, WebP, ZIP, DOC, DOCX, MP4, WebM, UTF-8 text).
- Served via `/api/files/[id]` with strict authorization checks, `X-Content-Type-Options: nosniff`, and `Content-Disposition: attachment` for private downloads.
- `SOURCE_CODE` ZIP downloads strictly require `order.sourceCodeUnlocked === true` or admin role.

## Transport, Input & Abuse Controls
- Security headers configured in `next.config.ts`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` (production).
- Same-origin CSRF validation (`verifyRequestOrigin`) on cookie-authenticated mutations.
- Strict Zod input schemas across all API routes.
- Prisma parameterized queries prevent SQL injection.
- Sliding-window rate limiting on login, registration, password reset, contact, order creation, and uploads. *(For multi-instance horizontal scaling, pair with Redis or edge WAF rate limiting such as Cloudflare.)*
- Immutable `AuditLog` entries for authentication, orders, quotations, payments, campaign changes, and CMS edits.
