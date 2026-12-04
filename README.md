# ken_craft

Wholesale website for KenCraft Inc., a New York sterling silver jewelry wholesaler (since 1984). A rebuild of kencraft925.com with a public site, a private wholesale catalog and cart, and a staff admin.

**Status:** all pages are built on sample data (`src/lib/mock.ts`). There is no database or real sign-in yet, so the buyer area and `/admin` are demos.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP for motion. Planned: PostgreSQL with Drizzle (schema and migrations already in `src/db` and `drizzle/`), Better Auth, Resend, S3 or R2.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
npm run typecheck
```

Copy `.env.example` to `.env.local` and set `DATABASE_URL` once Postgres is connected.

## Layout

See [the project structure guide](docs/PROJECT_STRUCTURE.md) for a folder map and where to make common changes.

- `src/app/(site)` public pages: home, departments, collections, search, apply, sign-in
- `src/app/(shop)` signed-in buyer area: catalog, cart, checkout, account
- `src/app/admin` staff area: accounts, catalog, orders, staff, audit log
- `src/lib/taxonomy.ts` department and collection names (no prices, safe for client code)
- `src/lib/mock.ts` sample products, prices and orders (server and private pages only)
- `src/db`, `drizzle/` Postgres schema and migrations

## Photos

Placeholder stock photos from Unsplash live in `public/photos` (credits in `public/photos/CREDITS.md`). Replace them with KenCraft's own product photos before launch.

## Before launch

Prices must only reach approved buyers, and every server action and route must check the session and role itself. See the project brief for the full security list.
