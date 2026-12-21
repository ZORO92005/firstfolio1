# Admin Control Center Guide

The private studio control center lives at:

```text
/control-center
```

It is intentionally **never linked** in public navigation or the footer, sets `X-Robots-Tag: noindex, nofollow, noarchive`, and enforces server-side `ADMIN` / `SUPER_ADMIN` authorization on every page and API endpoint.

## Sections

1. **Overview (`/control-center`):** Real database KPIs (customers, enquiries, new/active/completed orders, verified launch bookings & remaining spots, verified revenue, pending payments), integration readiness indicators (never revealing secrets), recent orders, and recent audit activity.
2. **Orders (`/control-center/orders`):** Search and filter by status. Select any order to:
   - Transition across the complete lifecycle: `NEW_REQUEST → UNDER_REVIEW → QUOTATION_SENT → WAITING_FOR_ADVANCE → CONFIRMED → DEVELOPMENT → PREVIEW_READY → REVISION → WAITING_FOR_FINAL_PAYMENT → COMPLETED → DELIVERED` (plus `CANCELLED` / `REJECTED`).
   - Save hidden internal notes, assign delivery dates, publish the final live website URL, upload the final source code `.zip` archive (private storage), and toggle the customer source code unlock override.
   - Issue itemized quotations (automatically calculates 50% advance / 50% final split, creates revision snapshots, notifies the customer).
   - Publish preview links (moves order to `PREVIEW_READY`).
   - Record manual verified payments (UPI/bank transfer) with transaction reference — runs the exact same atomic booking & invoice transaction as Razorpay.
   - Message the customer directly.
3. **Customers (`/control-center/customers`):** Search registered customers, inspect order/payment counts, suspend/activate accounts (suspension revokes all active sessions immediately).
4. **Payments (`/control-center/payments`):** Inspect all Razorpay & manual transactions, open printable invoices, and mark verified entries refunded when refunds are executed in Razorpay.
5. **Launch Offer (`/control-center/campaign`):** Toggle active status, adjust launch price, advance/final split, maximum bookings limit, start/end dates, inclusions, exclusions, and terms. Inspect the live table of confirmed bookings.
6. **CMS & Content (`/control-center/cms`):**
   - Edit homepage & about headings/copy (`DRAFT` or `PUBLISHED`)
   - Update package prices, visibility, and metadata
   - Add/delete showcase projects (toggle the `Demonstration Project` badge)
   - Manage FAQs
   - Add verified client testimonials (section remains hidden on the public website until real testimonials are published)
   - Upload/preview/delete public media assets
   - Review contact form enquiries
7. **Settings (`/control-center/settings`):** Brand name, tagline, custom logo URL, announcement bar toggle/text/link, email/phone/WhatsApp, social links, SEO title/description, and Maintenance Mode.
8. **Audit Logs (`/control-center/audit-logs`):** Chronological security trail of logins, failures, orders, quotations, payments, campaign edits, and CMS changes.
