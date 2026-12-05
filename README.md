# Qurbi — SaaS Qurban & Aqiqah

**Pilot free-first by ASK Studio.** One deployment, multiple merchant stores, with separate data and direct bank transfers. Original single-store redesign is preserved in `feat/qurbi-modern-commerce` and archived under `legacy/app`; its routes and DOKU/OTP APIs are NOT deployed in the SaaS build.

## MVP
- Google OAuth; one owner, one merchant, unique store path `/s/<slug>`.
- Onboarding, editable store information, catalog (Qurban/Aqiqah), stock, checkout, manual deposit and balance, order status, private proof verification.
- Trial 14 days. Starter Rp49,000/30 days (30 products); Business Rp99,000/30 days (150 products). Manual subscription verification by explicitly configured platform operator at `/platform-admin`. Prices are pilot proposals.
- Merchant and platform billing separated; no DOKU, WhatsApp OTP, Redis, or paid service required.
- Archived single-store cart and structured patungan/aqiqah workflow are not part of initial SaaS checkout; notes are free text, single-product reservation only. Multi-staff, multi-branch, automated refunds, custom domain, catered packages and private R2 storage are future milestones.

## Local development
```sh
npm ci
cp .env.example .env
# Set DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET, GOOGLE_CLIENT_ID/SECRET, APP_URL.
npm run db:migrate   # empty development/staging database only
npm run dev
npm run typecheck
npm test
npm run cf:build
npm run cf:check
```

## Staging on Cloudflare Workers Free
Next.js + OpenNext, Prisma JS query engine with Neon WebSocket adapter; serialized financial/stock transactions. Deploy only the staging Worker (`qurbi-staging`), using `npm run cf:build && npx wrangler deploy`. Create a distinct free Neon project in Singapore, use pooled URL for request runtime and direct URL for migrations. Do not deploy to production or migrate any existing database without backup and verification.

Runtime secrets (never commit): `DATABASE_URL`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `QURBI_ADMIN_EMAIL`, `QURBI_BILLING_BANK`, `QURBI_BILLING_ACCOUNT`, `QURBI_BILLING_HOLDER`. Set `APP_URL` and `AUTH_URL` to the exact HTTPS staging origin. Register Google callback `<origin>/api/auth/callback/google`. Operator is the verified Google email only; no default admin or seeded credential. Billing cannot be submitted until its bank account is available.

## Free-tier guardrails
Pilot maximum 20 merchant accounts, 100 transfer receipt submissions per merchant per rolling 30 days, 6 per order, 4 subscription submissions per merchant per rolling 30 days, 150 KB per JPEG/PNG. Proofs are stored privately in PostgreSQL; no public URLs. Use R2 when quota and billing enrollment can be safely configured; the pilot DB should be monitored and receipt retention defined before commercial launch. Product photos use optional HTTPS URLs (merchant-owned hosting) or mascot placeholder. Auth-required and API paths must not be cached. No guarantee of zero cost beyond provider quotas. No automatic payment confirmation or refund; merchant must check bank mutation before approval. Stock is manually returned when unpaid order is cancelled by owner. A suspended/expired store cannot accept new orders. Existing orders remain visible to their owners; expired shops may review existing payments.

## Release gate
Local typecheck, Vitest, Next production build/OpenNext dry run, actual Cloudflare runtime, Neon migrations and cross-merchant end-to-end tests. Google OAuth credentials and operator bank details required for end-to-end paid workflow. Pilot only until runtime, quota, banking and tenant isolation are verified with real test accounts.
