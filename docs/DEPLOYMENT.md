# Production Deployment & Hosting Compatibility Guide

## Hosting Compatibility Checklist (For ~100 GB Storage Plans)

Before deploying to your existing hosting plan, verify every item below with your hosting control panel or support team:

| Requirement | Required for Full FirstFolio | Why |
|---|---|---|
| Persistent Node.js runtime | **Yes** (`>= 20.x`, ideally `22.x` or `24.x`) | Next.js App Router SSR + API routes require a running Node server (`npm run start`) |
| PostgreSQL database | **Yes** (`>= 15`) | Prisma ORM schema, row-level locking (`FOR UPDATE`), transactions |
| Outbound HTTPS access | **Yes** | Razorpay REST API, SMTP relay, S3/R2 storage |
| Persistent private filesystem (or S3/R2) | **Yes** | Private uploads stored outside `public/` |
| Request upload size limit | `>= 15 MB` (up to `50 MB` for source ZIPs) | Resumes, screenshots, and final source code archives |
| HTTPS / SSL Certificate | **Yes** | Required for `Secure` HttpOnly session cookies & Razorpay |
| Background process / PM2 / Restart policy | **Yes** | Keeps Node.js alive after restarts |

### Important Note on Standard Shared Hosting
Standard PHP/HTML shared hosting (even with 100 GB disk space) **cannot** run persistent Next.js servers or Prisma PostgreSQL connections unless your provider explicitly enables **cPanel Node.js Selector / CloudLinux Passenger / VPS SSH** AND provides **PostgreSQL**.

## Recommended Deployment Options

### Option A — Single VPS / Node.js Hosting (Best if your host provides Node + PostgreSQL)
```bash
# On server (Ubuntu / Debian)
git clone <your-repo> firstfolio
cd firstfolio
npm ci
cp .env.example .env   # populate production values
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run admin:create
npm run build
pm2 start "npm run start" --name firstfolio
```
Place Nginx or Caddy in front with automatic TLS (Let's Encrypt) and `client_max_body_size 60M;`.

### Option B — Managed Low-Cost Architecture (If shared hosting lacks Node/PostgreSQL)
- **App Hosting:** Vercel, Railway, or Render (native Next.js 16 runtime + SSL)
- **Database:** Neon or Supabase PostgreSQL (`DATABASE_URL` + optional `DIRECT_URL`)
- **File Storage:** Cloudflare R2 or AWS S3 (`STORAGE_DRIVER="s3"`) — free egress on R2!
- **Email:** Resend, Brevo, or Zoho SMTP
- **Domain:** Point DNS `A`/`CNAME` from your existing registrar to the app host.

## Post-Deploy Checklist

1. Confirm `NODE_ENV="production"` and `NEXT_PUBLIC_APP_URL="https://your-domain.com"`.
2. Configure Razorpay live keys and register webhook endpoint:
   `https://your-domain.com/api/payments/razorpay/webhook`
   Events: `payment.captured`, `payment.failed`.
3. Verify `/api/admin/overview` returns `403` when unauthenticated.
4. Submit a real test order, test file upload, issue quotation, verify a real low-value transaction (or manual payment), verify invoice & launch booking counter increment, and confirm audit log entries.
5. Keep your `.env` out of Git and rotate `SESSION_SECRET` and API keys immediately if exposed.
