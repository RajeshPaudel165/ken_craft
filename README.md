# ken_craft

Wholesale website for KenCraft Inc., a New York sterling silver jewelry wholesaler (since 1984). A rebuild of kencraft925.com with a public site, a private wholesale catalog and cart, and a staff admin.

**Status:** the catalog, buyer sign-in, cart, checkout, order history and staff account approval run on Postgres. The admin dashboard, catalog editor, orders, staff and audit-log screens still show sample data (`src/lib/mock.ts`).

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP for motion. PostgreSQL with Drizzle (`src/db`, `drizzle/`), Better Auth for buyer sign-in (email + password, Google). Planned: Resend, S3 or R2.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
npm run typecheck
```

The site needs a Postgres database, including for `npm run build`. Any host works (Neon, Supabase, a local install).

```bash
cp .env.example .env.local   # then fill in DATABASE_URL and BETTER_AUTH_SECRET
npm run db:migrate           # create the tables
npm run db:seed              # load departments, collections and the sample products
npm run staff:setup -- --email you@example.com   # a staff login for /admin
```

On Vercel, the `vercel-build` script runs the migrations and seeds an empty catalog before every build, so a new database is set up by the first deploy.

### How buyer sign-in works

1. A buyer registers at `/sign-up` with email and password, or with Google and then the business form. This creates a **pending** `buyer_account`.
2. Staff approve it at `/admin/accounts` and pick the payment terms. Every decision is written to `audit_log`.
3. Approved buyers see prices at `/catalog`, and their cart and orders are saved. Pending or declined buyers see `/apply/submitted`.

Google sign-in appears when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set (see `.env.example` for the redirect URI). Sign-in tables are `auth_user`, `auth_session`, `auth_account` and `auth_verification`.

## Layout

See [the project structure guide](docs/PROJECT_STRUCTURE.md) for a folder map and where to make common changes.

- `src/app/(site)` public pages: home, departments, collections, search, apply, sign-in
- `src/app/(shop)` signed-in buyer area: catalog, cart, checkout, account
- `src/app/admin` staff area: accounts, catalog, orders, staff, audit log
- `src/lib/taxonomy.ts` department and collection names (no prices, safe for client code)
- `src/lib/data/` database reads (catalog, cart, orders, accounts)
- `src/lib/auth/` buyer sign-in (`buyer-auth.ts`, `buyer.ts`) and staff sign-in
- `src/lib/mock.ts` sample data: seeds the database and backs the admin screens not yet wired up
- `src/db`, `drizzle/` Postgres schema and migrations

## Photos

Placeholder stock photos from Unsplash live in `public/photos` (credits in `public/photos/CREDITS.md`). Replace them with KenCraft's own product photos before launch.

## Before launch

Prices must only reach approved buyers, and every server action and route must check the session and role itself. See the project brief for the full security list.
