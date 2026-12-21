# Database Guide (PostgreSQL + Prisma)

## Schema Overview

The schema lives in `prisma/schema.prisma` and defines 27 normalized models with foreign keys, unique constraints, and performance indexes:

- **Identity & Auth:** `User`, `Session`, `PasswordResetToken`, `CustomerProfile`, `Admin`
- **Catalog & Showcase:** `Package`, `Campaign`, `CampaignBooking`, `Project`
- **Orders & Quotations:** `Order`, `OrderItem`, `OrderActivity`, `Quotation`, `QuotationRevision`
- **Payments & Invoicing:** `Payment`, `Invoice`
- **Delivery & Communication:** `ProjectPreview`, `RevisionRequest`, `Message`, `Notification`, `UploadedFile`
- **CMS & Compliance:** `WebsiteContent`, `WebsiteMedia`, `WebsiteSettings`, `FaqItem`, `Testimonial`, `ContactEnquiry`, `AuditLog`

## Migrations Workflow

### Local Development
```powershell
npx prisma migrate dev --name init
```
(Or for rapid initial schema creation on an empty DB: `npx prisma db push`.)

### Production Deployment
```powershell
npx prisma migrate deploy
npm run prisma:seed
```

## Transaction-Safe ₹299 Launch Offer Cap

The 100-booking limit is enforced server-side inside `src/services/campaign.ts` (`finalizeVerifiedPaymentTx`) using **both**:

1. `Prisma.TransactionIsolationLevel.Serializable`
2. PostgreSQL row-level locking:
   ```sql
   SELECT id, "maxBookings", "isActive" FROM "Campaign" WHERE slug = 'launch-299' FOR UPDATE
   ```
3. Database unique constraints on `CampaignBooking`:
   - `orderId @unique`
   - `paymentId @unique`
   - `@@unique([campaignId, bookingNumber])`

Enquiries, drafts, failed payments, and abandoned checkouts never create `CampaignBooking` rows. Only verified `ADVANCE` or `FULL` payments increment the confirmed counter.

## Backups

Schedule automated daily PostgreSQL backups using `pg_dump` or your managed database provider's point-in-time recovery (PITR), and back up `private-uploads/` (or enable S3 bucket versioning).
