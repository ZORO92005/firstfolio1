# FirstFolio — Custom 3D Portfolio Website Development Studio

> **Your Identity. Your Portfolio. Your Future.**

FirstFolio is a complete full-stack web platform for a custom portfolio website development studio. Customers submit detailed portfolio briefs, receive written quotations, approve previews, pay securely (50% advance / 50% final), and download their finished source code archive. Administrators manage orders, customers, quotations, verified payments, the ₹299 launch campaign (transaction-safe 100-booking cap), and all website content via the private `/control-center` dashboard.

---

## Key Features

- **Interactive 3D Experience:** Three.js / React Three Fiber / Drei procedural hero environment with floating glass `CanvasTexture` portfolio cards, sculpted obsidian prism, counter-rotating metallic rings, instanced particle field, mouse/scroll camera choreography, offscreen pausing, adaptive desktop/tablet/mobile tiers, `prefers-reduced-motion` support, and graceful non-WebGL fallbacks.
- **Complete Public Site (16+ routes):** Home, Services, Pricing, Our Work (with 3 live original Demonstration Portfolio routes), Our Process, About Us, Searchable FAQ, Contact, 8-step Order Your Portfolio wizard, Auth (Login, Register, Forgot/Reset Password), Customer Dashboard, Privacy Policy, Terms & Conditions, Payment Status, and 404.
- **Launch Offer Engine (₹299 / First 100 Confirmed Bookings):** Real database counter using PostgreSQL row-level locking (`FOR UPDATE`) inside a `Serializable` Prisma transaction so concurrent verified advance payments can never exceed `maxBookings`. Never displays fake numbers when the database is offline.
- **Customer Portal (`/dashboard`):** Active order tracking, quotation acceptance/change requests/rejection, Razorpay checkout integration, invoice PDF/print downloads, preview approval & revision requests, direct studio messaging, and payment-gated source code ZIP download.
- **Private Admin Dashboard (`/control-center`):** Unlinked publicly and strictly protected server-side via RBAC (`ADMIN` / `SUPER_ADMIN`). Includes Overview analytics (live DB queries), Order Management, Customer Management, Quotation Builder, Payment Verification & Manual Payments, Launch Offer Campaign Manager, Full CMS (Page Copy, Packages, Projects, FAQs, Testimonials, Media Library, Enquiries), Website Settings, and immutable Audit Logs.
- **Security-First Engineering:** Salted `scrypt` password hashing, DB-backed `HttpOnly` sessions, server-side CSRF Origin checks, sliding-window rate limiting, strict Zod validation, magic-byte file upload verification stored outside `public/` (or S3/R2), HMAC-SHA256 Razorpay order & webhook verification, and zero hardcoded secrets or fake payment states.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4
- **3D & Motion:** Three.js, React Three Fiber v9, Drei v10, GSAP + ScrollTrigger, Framer Motion
- **Backend & ORM:** Next.js Server APIs + Prisma 6 + PostgreSQL
- **Validation:** Zod
- **Storage:** Private local filesystem (outside `public/`) or S3-compatible object storage (Cloudflare R2 / AWS S3 / MinIO)
- **Payments:** Razorpay REST API + HMAC verification + webhooks (plus admin-verified manual payments)
- **Email:** Nodemailer SMTP (gracefully degrades to DB-logged in-app notifications when unconfigured)

## Quick Start

See [docs/INSTALLATION.md](docs/INSTALLATION.md) for exact Windows PowerShell setup instructions.

```powershell
Copy-Item .env.example .env
# Edit .env with your DATABASE_URL and generated SESSION_SECRET
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run admin:create
npm run dev
```

## Documentation Index

- [docs/INSTALLATION.md](docs/INSTALLATION.md) — Step-by-step local setup (Windows PowerShell)
- [docs/DATABASE.md](docs/DATABASE.md) — PostgreSQL schema, migrations, seeding, transaction safety
- [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md) — Using `/control-center`, orders, CMS, and campaigns
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) — Hosting compatibility checklist (~100 GB shared hosting vs Node.js/PostgreSQL)
- [docs/GITHUB_DEPLOYMENT.md](docs/GITHUB_DEPLOYMENT.md) — GitHub Actions CI, Vercel, Render Blueprint & Docker deployment guide
- [docs/SECURITY.md](docs/SECURITY.md) — Security controls, secrets handling, and production checklist
- [.env.example](.env.example) — All supported environment variables
