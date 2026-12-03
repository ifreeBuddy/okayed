# Okayed

Zero-login client deliverable review and sign-off for solo creators.

Upload images, PDFs, or videos, share one magic link (`/r/[token]`), collect pinned or timestamped feedback in real time, and unlock final downloads on approval.

## Features

- **Zero-Login Review Studio**: Clients type their display name once, drop pixel-accurate pins on images and multi-page PDFs (or timestamps on videos), and click **Approve**.
- **Approval-Gated Downloads**: Keep files locked in private S3 storage until official sign-off.
- **Version History on One Link**: Publish `v2`, `v3`, and beyond without changing the magic URL.
- **Live Sync**: Sub-second comment, status, and approval updates via Neon Realtime (`@neon/realtime`).
- **Private & Shared Notes**: Attach internal creator reminders or shared client context per deliverable.
- **Free & Pro Plans**: Free tier supports up to 5 deliverables (20 MB max per file); Pro unlocks unlimited deliverables and file sizes via Razorpay.

## Tech Stack

- **Framework**: Next.js (App Router), React, TypeScript, Tailwind CSS
- **Database & Realtime**: Neon Serverless PostgreSQL, Drizzle ORM, `@neon/realtime`
- **Auth**: Neon Managed Better Auth (`@neon/auth`)
- **Storage**: Neon Object Storage (`@aws-sdk/client-s3`)
- **Payments**: Razorpay

## Quick Start

1. Copy `.env.example` to `.env` and fill in your Neon, Object Storage, Realtime, and Razorpay credentials.
2. Push the database schema and start the dev server:

```bash
npm install
npx drizzle-kit push
npm run dev
```
