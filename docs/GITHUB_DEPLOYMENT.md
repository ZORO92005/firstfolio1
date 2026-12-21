# GitHub Deployment Guide

Repository: `https://github.com/ZORO92005/firstfolio`

## Important Note: GitHub Pages Cannot Host FirstFolio
**GitHub Pages** only serves static HTML/CSS/JS files. FirstFolio is a full-stack Next.js 16 application with:
- Server-side API routes (`/api/**`)
- PostgreSQL database via Prisma ORM
- `HttpOnly` server-managed authentication sessions
- Private file uploads (outside `public/`)
- Server-side Razorpay order creation, HMAC verification, and webhooks

To deploy automatically from GitHub, connect `ZORO92005/firstfolio` to a full-stack host (Vercel, Render, Railway, or a Docker/VPS host). The included self-contained workflow [.github/workflows/deploy.yml](../.github/workflows/deploy.yml) runs on every push to `main` (and manual **Run workflow**):
- Verifies Prisma schema, TypeScript types, unit tests, and Next.js production build.
- **Automatically publishes a production Docker image to GHCR (`ghcr.io/zoro92005/firstfolio:latest`) with zero extra secrets.**
- Automatically deploys to **Vercel** and/or triggers **Render** once their optional repository secrets are added.

---

## Option 1: Vercel + Neon/Supabase PostgreSQL (Fastest from GitHub)

This repo includes [vercel.json](../vercel.json) preconfigured for Next.js (`npm ci`, `npm run build`, region `bom1` Mumbai).

1. Create a PostgreSQL database on [Neon](https://neon.tech) or [Supabase](https://supabase.com) and copy its `DATABASE_URL`.
2. In **Vercel** → **Add New Project** → Import `ZORO92005/firstfolio` from GitHub.
3. Add Environment Variables in Vercel Project Settings (**Production** & **Preview**):
   - `DATABASE_URL` — PostgreSQL connection string (with `?sslmode=require`)
   - `SESSION_SECRET` — generate locally with:
     ```powershell
     node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
     ```
   - `NEXT_PUBLIC_APP_URL` — your production URL (e.g. `https://your-domain.com`, no trailing slash)
   - `TRUSTED_ORIGINS` — comma-separated allowed origins (include your `*.vercel.app` URL and custom domain)
   - `STORAGE_DRIVER=s3` + `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` (required on serverless hosts because the local filesystem is ephemeral — Cloudflare R2 works well)
   - Optional: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - Optional: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`
4. Click **Deploy**.
5. From your local terminal (pointing temporarily to the production `DATABASE_URL`), push schema, seed catalog defaults, and create your first admin:
   ```powershell
   $env:DATABASE_URL="YOUR_PRODUCTION_POSTGRES_URL"
   npx prisma db push
   npm run prisma:seed
   npm run admin:create
   Remove-Item Env:DATABASE_URL
   ```

> **Note:** On Vercel, local file storage (`./private-uploads`) does **not** persist across invocations. Always configure `STORAGE_DRIVER="s3"` (AWS S3, Cloudflare R2, or Supabase S3) in production.

---

## Option 2: Render Blueprint (App + Managed PostgreSQL Together)

This repo includes [render.yaml](../render.yaml).

1. Go to **Render Dashboard** → **New** → **Blueprint**.
2. Connect GitHub repository `ZORO92005/firstfolio` (branch `main`).
3. Render automatically provisions the Node.js web service (`firstfolio`) and PostgreSQL database (`firstfolio-db`), generates `SESSION_SECRET`, and prompts for `NEXT_PUBLIC_APP_URL`, S3, Razorpay, and SMTP variables.
4. Once deployed, open the Render Shell (or connect locally with your DB's External Database URL) to run:
   ```bash
   npx prisma db push
   npm run prisma:seed
   npm run admin:create
   ```

---

## Option 3: Railway / Fly.io / VPS with Docker

This repo includes [Dockerfile](../Dockerfile) and [.dockerignore](../.dockerignore).

1. Connect `ZORO92005/firstfolio` on Railway or build directly on a VPS:
   ```bash
   docker build -t firstfolio .
   docker run -d -p 3000:3000 --env-file .env --name firstfolio firstfolio
   ```
2. Persist `/app/private-uploads` with a Docker volume (if using `STORAGE_DRIVER="local"`) or configure `STORAGE_DRIVER="s3"`.

---

## Pushing These Deployment Files to GitHub

After reviewing the files with `git status`, push to your GitHub repository:

```powershell
Set-Location "D:\Antigravity projects\firstfolio"
git push origin main
```

Once pushed, open **GitHub → Actions** tab to verify the **CI / Validate, Test & Build** workflow passes green.

---

## Post-Deployment Verification Checklist

- [ ] `https://your-domain.com/api/campaign` returns `databaseUnavailable: undefined` and real `maxBookings` / `confirmedBookings`.
- [ ] `https://your-domain.com/api/admin/overview` returns `403` when signed out.
- [ ] Register Razorpay webhook (if enabled) at `https://your-domain.com/api/payments/razorpay/webhook` for `payment.captured` and `payment.failed`.
- [ ] Sign in at `/control-center/login` using the `SUPER_ADMIN` created via `npm run admin:create`.
