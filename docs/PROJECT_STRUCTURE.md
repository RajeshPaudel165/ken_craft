# Project structure

KenCraft has three website areas: the public storefront, the buyer area, and staff administration. This guide shows where each part lives.

## Folder map

```text
kencraft demo/
├── src/
│   ├── app/              Pages, layouts, global styles, and route definitions
│   │   ├── (site)/       Public storefront
│   │   ├── (shop)/       Buyer catalog, cart, checkout, and account
│   │   └── admin/        Staff administration
│   ├── components/       Reusable interface components
│   ├── lib/              Shared helpers, product taxonomy, and sample data
│   └── db/               Database connection and schema
├── public/               Images and other files served directly by the website
│   └── photos/           Product placeholder photos and their credits
├── drizzle/              Database migrations and generated migration metadata
├── scripts/              Photo preparation utilities
├── docs/                 Project documentation
├── .vscode/              Editor organization settings
├── README.md             Overview, setup, and development commands
└── package.json          Dependencies and available commands
```

## Where to work

| Task | Location |
| --- | --- |
| Change a public page | `src/app/(site)/` |
| Change the buyer experience | `src/app/(shop)/` |
| Change staff pages | `src/app/admin/` |
| Change a shared visual element | `src/components/` |
| Change site-wide styling | `src/app/globals.css` |
| Change site details | `src/lib/site.ts` |
| Change sample products or orders | `src/lib/mock.ts` |
| Change departments or collections | `src/lib/taxonomy.ts` |
| Replace product photography | `public/photos/` |
| Work on database structure | `src/db/schema.ts` and `drizzle/` |

## Why pages have their own folders

Next.js uses folders to define website addresses. For example, `cart/page.tsx` creates `/cart`. Files such as `layout.tsx`, `page.tsx`, and `template.tsx` have framework-defined purposes.

Parenthesized folders such as `(site)`, `(shop)`, and `(panel)` group related pages and layouts without adding a segment to the address. Bracketed folders such as `[style]` represent changing values, such as a product style.

Keep these folders and framework filenames in place when organizing the project.

## Configuration and generated files

Root configuration files belong at the root so development tools can find them. In VS Code, configuration files are grouped under `package.json`; expand it to access them. Generated `.next`, `node_modules`, and TypeScript build-cache files are hidden from the Explorer. These settings affect editor navigation only.

`package-lock.json` pins dependency versions and should stay in version control. The `drizzle/meta/` files track migration history and should stay with the migrations.

## Current demo status

The pages use sample data. Database-backed authentication and live ordering are not implemented yet. See the README for setup and launch considerations.
