# Authplate

A modern authentication boilerplate for Next.js with BetterAuth, PostgreSQL (Prisma), Stripe, and Paddle.

## Features

- **Next.js 16+** with App Router
- **BetterAuth** — credentials, Google, GitHub OAuth
- **PostgreSQL** via Prisma 7 (Neon, Supabase, or any Postgres)
- **Stripe & Paddle** payment integration
- **OTP email verification** via Nodemailer
- **Rate limiting**, dark/light mode, TypeScript, Tailwind CSS
- **AI-agent ready** — generates `llms.txt`, `llms-full.txt` and a `.md` version of every public page

## Requirements

- Node.js v20+
- pnpm v11+
- PostgreSQL database (Neon recommended)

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

# Paddle
PADDLE_API_KEY=""
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=""
PADDLE_NOTIFICATION_WEBHOOK_SECRET=""
NEXT_PUBLIC_PADDLE_ENV="sandbox"
```

### 3. Set up the database

Generate the Prisma client and push the schema to your database:

```bash
pnpm db:generate
pnpm db:push
```

### 4. Run the dev server

```bash
pnpm dev
```

App runs at [http://localhost:3000](http://localhost:3000).

---

## Database

Authplate uses **PostgreSQL** with Prisma 7. Any Postgres provider works. [Neon](https://neon.tech) is recommended for serverless deployments (free tier available).

### Scripts

| Command | Description |
| --- | --- |
| `pnpm db:generate` | Regenerate Prisma client from schema |
| `pnpm db:push` | Push schema to DB without migration files (dev/prototyping) |
| `pnpm db:migrate` | Create and apply a named migration (dev) |
| `pnpm db:migrate:prod` | Apply pending migrations (production deploys) |
| `pnpm db:studio` | Open Prisma Studio visual editor |

### Schema changes

After editing `prisma/schema.prisma`:

```bash
# Development — creates a migration file + applies it
pnpm db:migrate

# Or push directly without migration files (prototyping only)
pnpm db:push

# Regenerate the Prisma client
pnpm db:generate
```

> The generated client lives at `src/generated/prisma/` (gitignored). Always run `pnpm db:generate` after schema changes or a fresh `pnpm install`.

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

Configure pricing tiers in `src/app/actions/paddle/pricing-tier.ts` (Paddle) or `src/config/stripe.ts` (Stripe).

### Paddle

1. Create a [Paddle account](https://paddle.com)
2. Get `PADDLE_API_KEY` and `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` from the dashboard
3. Set up a webhook pointing to `https://yourdomain.com/api/paddlehooks`
4. Copy the webhook secret to `PADDLE_NOTIFICATION_WEBHOOK_SECRET`
5. Set `NEXT_PUBLIC_PADDLE_ENV=sandbox` for testing, `production` for live

### Stripe

1. Get keys from the [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
2. Set up a webhook pointing to `https://yourdomain.com/api/stripe-hooks`
3. Copy the webhook signing secret to `STRIPE_WEBHOOK_SECRET`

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
  -e PADDLE_API_KEY="..." \
  -e NEXT_PUBLIC_PADDLE_CLIENT_TOKEN="..." \
  -e PADDLE_NOTIFICATION_WEBHOOK_SECRET="..." \
  -e NEXT_PUBLIC_PADDLE_ENV="production" \
  authplate
```

> `DATABASE_URL` is needed at build time (`prisma generate`) and at runtime. Pass it as both `--build-arg` and `-e`.

---

## License

MIT — see `LICENSE`.

---

Built by [Zeon Studio](https://zeon.studio)
