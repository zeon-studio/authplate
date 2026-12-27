# Script Usage

This skill explains the custom Node.js scripts and `pnpm` commands available in this Authplate template.

## Script Run Precedence (Getting Started)

When setting up the project or starting work, you **must** run scripts in a specific order:

1. **Install Dependencies**: `pnpm install`
2. **Setup Database**: `pnpm db:migrate` on an empty PostgreSQL 15+ database
3. **Start Development**: `pnpm dev`

> **CRITICAL**: The database must be set up *before* running the development server.

## Available pnpm Commands (`package.json`)

### Development & Build

#### `pnpm dev`

Starts the local development server.

- **What it does**: Runs `next dev` to start the Next.js development server with hot module replacement.

#### `pnpm build`

Compiles the application for production.

- **What it does**: Runs `scripts/jsonGenerator.mjs`, then `next build`, then `scripts/llmsGenerator.mjs`.

#### `pnpm start`

Starts the production server.

- **What it does**: Runs `next start` to serve the previously built application.

### Database (Prisma)

#### `pnpm db:generate`

Regenerates the contract files the database client reads.

- **What it does**: Runs `prisma contract emit`, which writes `contract.json` and `contract.d.ts` to `src/prisma/`. Both are committed. `db:push` and `db:plan` run it for you.

#### `pnpm db:push`

Updates the database to match the schema.

- **What it does**: Runs `prisma contract emit` and `prisma db update`, which asks before any change that could lose data. Best for prototyping — applies schema changes without creating migration files.

#### `pnpm db:plan --name <name>`

Writes a database migration.

- **What it does**: Runs `prisma contract emit` and `prisma migration plan`. Creates a migration in `migrations/app/` without applying it. **Use this for production-ready schema changes.**

#### `pnpm db:migrate`

Applies pending migrations to the development database.

- **What it does**: Runs `prisma db migrate`, which also records the new state in `migrations/app/refs/db.json` so the next plan starts there.

#### `pnpm db:migrate:prod`

Applies pending migrations in production.

- **What it does**: Runs `prisma db migrate --no-advance-ref`. Applies existing migrations without changing any files. **Use this in CI/CD pipelines.**

#### `pnpm db:studio`

Opens the Prisma Studio database GUI.

- **What it does**: Runs `prisma studio`, which opens a browser-based UI to inspect and edit database records directly.

### Schema Changes Precedence

After editing `src/prisma/contract.prisma`, run these in this exact order:

1. Write a migration: `pnpm db:plan --name <name>`, then review it in `migrations/app/`
2. Apply it: `pnpm db:migrate`

When prototyping, `pnpm db:push` replaces both steps.

### Testing (Vitest)

#### `pnpm test`

Runs all unit and contract test suites once.

- **What it does**: Executes `vitest run` on tests located in `tests/`.

#### `pnpm test:watch`

Runs Vitest in interactive watch mode for TDD.

#### `pnpm test:contract`

Runs validation schema and utility contract tests (`tests/contract`).

#### `pnpm test:routes`

Runs route protection and proxy middleware tests (`tests/routes`).

#### `pnpm test:services`

Runs service and content parser tests (`tests/services`).

### Code Quality

#### `pnpm lint`

Lints the source code.

- **What it does**: Runs ESLint across all `.js`, `.jsx`, `.ts`, `.tsx` files in `src/`.

#### `pnpm format`

Formats the source code.

- **What it does**: Runs Prettier to auto-format all files in `src/`.

### Utility Scripts

#### `pnpm generate-json`

Generates content index JSON files.

- **What it does**: Runs `node scripts/jsonGenerator.js` to scan markdown content and compile indexes.

#### `pnpm generate-llms`

Generates `llms.txt`, `llms-full.txt` and one `.md` file per public page in `public/`.

- **What it does**: Runs `node scripts/llmsGenerator.mjs`, which converts the HTML of the last build to Markdown. It runs as part of `pnpm build`; on its own it needs an existing `.next` build.

#### `pnpm remove-darkmode`

Strips dark mode capabilities from the template.

- **What it does**: Runs `scripts/removeDarkmode.mjs` to remove the `dark:` classes, the `.dark` colors, the theme switcher, the dark logo and their settings, then auto-formats the code. If a customized file still has dark mode code, it lists the file and changes nothing.
- **Afterwards**: Run `pnpm remove next-themes` if nothing else uses it.

## The `scripts/` Directory

- **`jsonGenerator.mjs`**: Scans the markdown content and compiles it into JSON index files used for content rendering.
- **`llmsGenerator.mjs`**: Converts the built pages to `llms.txt`, `llms-full.txt` and `.md` files in `public/` (gitignored). Configured by `llms` in `src/config/config.json`.
- **`removeDarkmode.mjs`**: A utility that removes all dark mode related code (CSS classes, theme variants) from the template.

## Common Mistakes / What NOT to do

- **DO NOT** manually edit `src/prisma/contract.json` or `src/prisma/contract.d.ts`. Run `pnpm db:generate` after changing `src/prisma/contract.prisma` instead.
- **DO NOT** use `pnpm db:push` in production. Use `pnpm db:plan` to create proper migration files that can be tracked in version control.
- **DO NOT** use Prisma 7 commands (`prisma generate`, `prisma migrate dev`) or its query API (`prisma.user.findUnique`). This project uses Prisma 8: `db.orm.public.User.where({ id }).first()`.
- **DO NOT** manually edit generated output files. Edit the source content or configuration files instead.
