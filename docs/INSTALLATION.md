# Local Installation Guide (Windows PowerShell)

## Prerequisites

- **Node.js 20.x, 22.x, or 24.x** (`node -v`)
- **npm 10+** (`npm -v`)
- **PostgreSQL 15+** — Either local PostgreSQL, Docker, or a managed cloud database (Neon / Supabase / Railway)

> **Note:** On the development machine inspected during initialization, Node.js `v24.21.0` and npm `12.1.0` were installed, while PostgreSQL was not present in `PATH`. You can install PostgreSQL locally via `winget install PostgreSQL.PostgreSQL.16` or connect to a free Neon/Supabase PostgreSQL URI in `.env`.

## 1. Install Dependencies

```powershell
Set-Location "D:\Antigravity projects\firstfolio"
npm install
```

If npm 12 asks to approve install scripts for Prisma/esbuild:

```powershell
npm install-scripts approve @prisma/client prisma @prisma/engines esbuild
```

## 2. Configure Environment Variables

```powershell
Copy-Item .env.example .env
```

Generate a cryptographically random `SESSION_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Open `.env` and fill in:
- `DATABASE_URL` — your real PostgreSQL connection URI
- `SESSION_SECRET` — the generated random value above
- `NEXT_PUBLIC_APP_URL` — `http://localhost:3000`
- Optional: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- Optional: `SMTP_*`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`
- Optional: `STORAGE_DRIVER="s3"` and `S3_*` variables (defaults safely to `local` outside `public/` at `./private-uploads`)

## 3. Initialize Database & Seed Studio Defaults

```powershell
npx prisma generate
npx prisma db push
npm run prisma:seed
```

`prisma/seed.ts` ONLY seeds packages, the ₹299 launch campaign definition (`0` bookings), 3 clearly labeled demonstration projects, default FAQs, global settings, and editable CMS copy. It never creates fake customers, orders, payments, or default admin credentials.

## 4. Create the First Admin Account Securely

```powershell
npm run admin:create
```

The interactive CLI prompts for your email, full name, and a strong password (minimum 12 characters). It hashes the password with salted `scrypt` and grants `SUPER_ADMIN` privileges.

## 5. Run Development Server

```powershell
npm run dev
```

- Public Website: `http://localhost:3000`
- Customer Dashboard: `http://localhost:3000/dashboard` (after login)
- Admin Control Center: `http://localhost:3000/control-center/login` (not linked publicly)

## 6. Verification Commands

```powershell
npm run typecheck
npm run test:unit
npm run build
npm run start
```
