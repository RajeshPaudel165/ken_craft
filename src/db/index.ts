import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { pgPool?: Pool };

function connect() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  // Reuse one pool across hot reloads in dev.
  const pool = (globalForDb.pgPool ??= new Pool({ connectionString: process.env.DATABASE_URL }));
  return drizzle(pool, { schema });
}

let client: ReturnType<typeof connect> | undefined;

// Connects on first use, not on import: a build has no database settings and must
// still be able to load every page.
export const db = new Proxy({} as ReturnType<typeof connect>, {
  get(_, property) {
    const real = (client ??= connect());
    const value = Reflect.get(real, property);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
