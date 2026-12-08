// Staff accounts and password checks. Server only (uses node:crypto scrypt).
//
// Accounts come from the STAFF_USERS environment variable, a JSON array:
//   [{"email":"a@b.com","name":"Ada","role":"manager","hash":"scrypt.<salt>.<hash>"}]
// Create or update entries with `npm run staff:setup`. This is the stand-in for the
// staff_user table until Postgres is connected.
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { StaffRole } from "./session";
import { staffStore } from "./store";

const staffSchema = z.array(
  z.object({
    email: z.string().email(),
    name: z.string().min(1),
    role: z.enum(["manager", "account", "catalog", "order"]),
    hash: z.string().startsWith("scrypt."),
  }),
);
export type StaffRecord = z.infer<typeof staffSchema>[number];

export function loadStaff(): StaffRecord[] {
  const raw = process.env.STAFF_USERS;
  if (!raw) return [];
  try {
    return staffSchema.parse(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function authConfigured(): boolean {
  return loadStaff().length > 0 && (process.env.SESSION_SECRET?.length ?? 0) >= 32;
}

// Keep these parameters in sync with scripts/staff-setup.mjs.
const KEYLEN = 64;
const COST = { N: 16384, r: 8, p: 1 } as const;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEYLEN, COST);
  return `scrypt.${salt.toString("base64url")}.${hash.toString("base64url")}`;
}

function checkPassword(password: string, stored: string): boolean {
  const [, saltB64, hashB64] = stored.split(".");
  if (!saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64url");
  const actual = scryptSync(password, Buffer.from(saltB64, "base64url"), expected.length, COST);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// A throwaway hash so an unknown email costs the same time as a wrong password.
const DUMMY = hashPassword("not-a-real-password");

// Used for customers too. A missing hash takes as long as a wrong password.
export function passwordMatches(password: string, stored: string | undefined): boolean {
  return checkPassword(password, stored ?? DUMMY) && !!stored;
}

type Account = { email: string; name: string; role: StaffRole };

// Who may be signed in right now: command-line accounts, then approved sign-ups.
export async function findAccount(email: string): Promise<Account | null> {
  const setup = loadStaff().find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (setup) return { email: setup.email, name: setup.name, role: setup.role };
  const r = await (await staffStore()).find(email);
  return r?.status === "approved" && r.role ? { email: r.email, name: r.name, role: r.role } : null;
}

// "pending" is only returned for the right password, so it reveals nothing to guessers.
export async function authenticate(email: string, password: string): Promise<Account | "pending" | null> {
  const setup = loadStaff().find((u) => u.email.toLowerCase() === email.toLowerCase());
  const request = setup ? undefined : await (await staffStore()).find(email);
  const ok = checkPassword(password, setup?.hash ?? request?.hash ?? DUMMY);
  if (!ok || (!setup && !request)) return null;
  return (await findAccount(email)) ?? "pending";
}
