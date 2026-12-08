// Staff accounts and password checks. Server only (uses node:crypto scrypt).
//
// Accounts come from the STAFF_USERS environment variable, a JSON array:
//   [{"email":"a@b.com","name":"Ada","role":"manager","hash":"scrypt.<salt>.<hash>"}]
// Create or update entries with `npm run staff:setup`. This is the stand-in for the
// staff_user table until Postgres is connected.
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import type { StaffRole } from "./session";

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

export function authenticate(email: string, password: string): { email: string; name: string; role: StaffRole } | null {
  const user = loadStaff().find((u) => u.email.toLowerCase() === email.toLowerCase());
  const ok = checkPassword(password, user?.hash ?? DUMMY);
  return user && ok ? { email: user.email, name: user.name, role: user.role } : null;
}

// Best-effort brute-force limit: 5 failures per email+IP lock sign-in for 15 minutes.
// In memory, so on serverless hosting it is per instance. The real build should use a
// shared store (Redis or the database) and add Turnstile.
const attempts = new Map<string, { failures: number; lockedUntil: number }>();
const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;

export function isLocked(key: string): boolean {
  const a = attempts.get(key);
  return !!a && a.lockedUntil > Date.now();
}
export function recordFailure(key: string): void {
  const a = attempts.get(key) ?? { failures: 0, lockedUntil: 0 };
  if (a.lockedUntil && a.lockedUntil <= Date.now()) {
    a.failures = 0;
    a.lockedUntil = 0;
  }
  a.failures += 1;
  if (a.failures >= MAX_FAILURES) a.lockedUntil = Date.now() + LOCK_MS;
  attempts.set(key, a);
}
export function clearFailures(key: string): void {
  attempts.delete(key);
}
