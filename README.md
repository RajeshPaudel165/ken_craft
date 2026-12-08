# ken_craft

Wholesale website for KenCraft Inc., a New York sterling silver jewelry wholesaler (since 1984). A rebuild of kencraft925.com with a public site, a private wholesale catalog and cart, and a staff admin.

**Status:** staff and customer accounts are real (Postgres, with sign-in and approval). Carts and orders are real too. Products and prices are samples (`src/lib/mock.ts`) until staff add their own under Catalog in the admin site. The buyer area needs `DATABASE_URL` and `SESSION_SECRET`.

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

## Admin site

The staff area has its own address and is not reachable from the public site.

- Locally: http://admin.localhost:3000 (create an account first with `npm run staff:setup -- --email you@example.com`)
- Hosted: add a second domain such as `admin.kencraft925.com` to the same deployment and set `ADMIN_HOST` to it, along with `SESSION_SECRET` and `STAFF_USERS`

Other staff use "Request access" on the admin sign-in page, and a manager approves them on the Staff page. With `DATABASE_URL` set (for example a Neon database), requests, accounts and the wrong-password lockout are stored there; run `npm run db:migrate` once to create the tables. Without it they go to `.data/staff.json` (gitignored), and sign-up is switched off on Vercel.

## Customers and orders

An application from `/sign-up` waits in the admin site under Accounts until someone approves it and picks payment terms. Approved customers can sign in, add to the cart and place orders. Each order gets an order number and a tracking ID. Staff add the courier's tracking number on the order page when it ships.

Customers see four statuses (Order placed, Being prepared, Shipped, Cancelled) and can cancel only while an order is still "Order placed". In their account they can also message staff about an order, search and download orders, print one, save items, order from a pasted SKU list, and change their settings.

Each SKU is in stock, made to order or out of stock (set in the product form or a `stock` column in the import sheet). Out of stock items cannot be ordered. Before an order ships, staff can change quantities and leave a message the customer sees, and each order has an invoice and a packing slip. Managers have a Sales page. The PDF catalogs page stays hidden until files are listed in `src/lib/site.ts`.

Customer sessions end after 12 hours without a visit, and after 7 days at most.

Order emails are only sent when either `GMAIL_USER` and `GMAIL_APP_PASSWORD`, or `RESEND_API_KEY` and `EMAIL_FROM`, are set (see `.env.example`). Gmail wins if both are. Set `SITE_URL` too, so the emails can link to the order.

Applicants can upload a resale certificate; only account staff can download it, and each download is logged.

Password reset has no email step: the request appears under **Messages**, and account staff create a one-time link and send it themselves.

## Products

Add products under **Catalog** in the admin site, or import an .xlsx or .csv file (one row per SKU) and then upload photos named by style number or SKU. Photos and certificates are stored in the database. Hosts such as Vercel limit one upload to about 4.5 MB.

## Tests

`npm test` checks sessions, access rules, that public pages carry no prices, and spreadsheet import. It needs no database.

## Layout

See [the project structure guide](docs/PROJECT_STRUCTURE.md) for a folder map and where to make common changes.

- `src/app/(site)` public pages: home, departments, collections, search, apply, sign-in
- `src/app/(shop)` signed-in buyer area: catalog, cart, checkout, account
- `src/app/admin` staff area: accounts, catalog, orders, staff, audit log (served only on the admin address)
- `src/lib/taxonomy.ts` department and collection names (no prices, safe for client code)
- `src/lib/mock.ts` sample products, prices and orders (server and private pages only)
- `src/db`, `drizzle/` Postgres schema and migrations

## Photos

Placeholder stock photos from Unsplash live in `public/photos` (credits in `public/photos/CREDITS.md`). Replace them with KenCraft's own product photos before launch.

## Before launch

Prices must only reach approved buyers, and every server action and route must check the session and role itself. See the project brief for the full security list.
