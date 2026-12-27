# Authplate

A modern authentication boilerplate for Next.js with BetterAuth, and PostgreSQL (Prisma).

## Features

- **Next.js 16+** with App Router
- **BetterAuth** — credentials, Google, GitHub OAuth
- **PostgreSQL** via Prisma 8 (Neon, Supabase, or any Postgres 15+)
- **Pricing, subscription and billing pages**, ready to connect to a payment provider
- **OTP email verification** via Nodemailer
- **Rate limiting**, dark/light mode, TypeScript, Tailwind CSS
- **AI-agent ready** — generates `llms.txt`, `llms-full.txt` and a `.md` version of every public page

## Requirements

- Node.js v24.11+
- pnpm v11+
- PostgreSQL 15+ database (Neon recommended)

---

## Getting Started

### 1. Clone & install

```bash
git clone https://github.com/zeon-studio/authplate.git
cd authplate
pnpm install
```

### 2. Environment variables

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

```env
# Better Auth
BETTER_AUTH_SECRET="generate_a_random_secret"
BETTER_AUTH_URL="http://localhost:3000"

# OAuth
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Rate limiting
RATELIMIT_WINDOW=10
RATELIMIT_MAX=100

# Password hashing
SALT_ROUND=10

# Database (PostgreSQL)
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"

# Nodemailer
SENDER_EMAIL="your@email.com"
SENDER_PASSWORD="your_app_password"

# Stripe
NEXT_PUBLIC_STRIPE_PUBLIC_KEY=""
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""
```

### 3. Set up the database

Create the tables in an empty database:

```bash
pnpm db:migrate
```

### 4. Run the dev server

```bash
pnpm dev
```

App runs at [http://localhost:3000](http://localhost:3000).

---

## Database

Authplate uses **PostgreSQL** with Prisma 8. Any provider running Postgres 15 or later works. [Neon](https://neon.tech) is recommended for serverless deployments (free tier available).

### Scripts

| Command | Description |
| --- | --- |
| `pnpm db:generate` | Regenerate `contract.json` and `contract.d.ts` from the schema |
| `pnpm db:push` | Update the DB to match the schema without migration files (dev/prototyping) |
| `pnpm db:plan --name <name>` | Write a migration for the schema changes |
| `pnpm db:migrate` | Apply pending migrations (dev) |
| `pnpm db:migrate:prod` | Apply pending migrations (production deploys) |
| `pnpm db:studio` | Open Prisma Studio visual editor |

### Schema changes

After editing `src/prisma/contract.prisma`:

```bash
# Write a migration for the change, review it, then apply it
pnpm db:plan --name add_something
pnpm db:migrate

# Or update the database directly without migration files (prototyping only)
pnpm db:push
```

> `db:plan` and `db:push` regenerate `src/prisma/contract.json` and `src/prisma/contract.d.ts` for you. Commit both files, along with `migrations/`.

### Upgrading from Prisma 7

Prisma 8 stores enums as text and dates as `timestamptz`, and neither `pnpm db:migrate` nor `pnpm db:push` can convert the tables Prisma 7 created. Export any data you need, drop the database, create it again, and run `pnpm db:migrate`.

---

## Authentication

BetterAuth handles all auth flows. Configure providers in `src/lib/auth/auth.ts`.

### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials
3. Add `http://localhost:3000/api/auth/callback/google` as redirect URI

### GitHub OAuth

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Register a new OAuth App
3. Set callback URL to `http://localhost:3000/api/auth/callback/github`

### Email / OTP

Uses Nodemailer. For Gmail, create an [App Password](https://support.google.com/accounts/answer/185833) and use it as `SENDER_PASSWORD`.

---

## Payments

No payment provider is connected yet. What's included:

- Pricing tiers in `src/config/pricing.ts`, shown on the homepage after sign-in. Their buttons link to `/contact`.
- `Subscription` and `Payment` tables, shown on `/dashboard/subscriptions` and `/dashboard/billing`.
- The Stripe SDK (`src/lib/utils/stripe.ts`, `src/lib/utils/getStripe.ts`) and its env variables, as a starting point.

To take payments, add a checkout and a webhook route that write to those tables. Store the tier's `id` as the subscription's `planId` so the matching pricing card shows as active.

---

## llms.txt & Markdown pages

`pnpm build` converts the public pages to Markdown and writes these gitignored files to `public/`:

- `/llms.txt` — index of all pages
- `/llms-full.txt` — content of all pages in one file
- `/about.md`, `/blog/post-1.md`, … — one file per page

Pages also return their Markdown version when requested with an `Accept: text/markdown` header.

Configure it under `llms` in `src/config/config.json`. `exclude` skips a path and everything below it (`/` skips only the homepage). The homepage is excluded by default because it requires a login; remove `/` from the list if you make it public. Links use `site.base_url`, so set that to your domain.

---

## Docker

Build:

```bash
docker build --build-arg DATABASE_URL="your_postgres_url" -t authplate .
```

Run:

```bash
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  -e BETTER_AUTH_SECRET="..." \
  -e BETTER_AUTH_URL="https://yourdomain.com" \
  -e GOOGLE_CLIENT_ID="..." \
  -e GOOGLE_CLIENT_SECRET="..." \
  -e GITHUB_CLIENT_ID="..." \
  -e GITHUB_CLIENT_SECRET="..." \
  -e SENDER_EMAIL="..." \
  -e SENDER_PASSWORD="..." \
  authplate
```

> `DATABASE_URL` is needed at build time (`next build`) and at runtime. Pass it as both `--build-arg` and `-e`.

---

## License

MIT — see `LICENSE`.

---

Built by [Zeon Studio](https://zeon.studio)
