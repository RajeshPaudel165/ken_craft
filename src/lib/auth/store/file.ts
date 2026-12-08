// Used when there is no DATABASE_URL. Kept in a gitignored JSON file, lockouts in memory.
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { LOCK_MS, MAX_FAILURES, MAX_PENDING, type StaffRequest, type StaffStore } from "./types";

// The ignore comment stops the build tracing the whole project for this runtime path.
const file = () => process.env.STAFF_DATA_FILE ?? path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "staff.json");
const attempts = new Map<string, { failures: number; lockedUntil: number }>();

// An unreadable file throws rather than being treated as empty and overwritten.
const read = (): StaffRequest[] => (existsSync(/* turbopackIgnore: true */ file()) ? JSON.parse(readFileSync(/* turbopackIgnore: true */ file(), "utf8")) : []);

function write(all: StaffRequest[]) {
  mkdirSync(path.dirname(file()), { recursive: true });
  writeFileSync(file(), JSON.stringify(all, null, 2));
}

export const fileStore: StaffStore = {
  async list() {
    return read();
  },
  async find(email) {
    return read().find((r) => r.email.toLowerCase() === email.toLowerCase());
  },
  async add(input) {
    const all = read();
    const email = input.email.toLowerCase();
    if (all.some((r) => r.email.toLowerCase() === email)) return "exists";
    if (all.filter((r) => r.status === "pending").length >= MAX_PENDING) return "full";
    write([...all, { ...input, email, id: randomUUID(), createdAt: new Date().toISOString(), status: "pending" }]);
    return "saved";
  },
  async setRole(id, role) {
    write(read().map((r) => (r.id === id ? { ...r, status: "approved", role } : r)));
  },
  async remove(id) {
    write(read().filter((r) => r.id !== id));
  },
  async isLocked(key) {
    return (attempts.get(key)?.lockedUntil ?? 0) > Date.now();
  },
  async recordFailure(key) {
    const a = attempts.get(key) ?? { failures: 0, lockedUntil: 0 };
    if (a.lockedUntil && a.lockedUntil <= Date.now()) Object.assign(a, { failures: 0, lockedUntil: 0 });
    a.failures += 1;
    if (a.failures >= MAX_FAILURES) a.lockedUntil = Date.now() + LOCK_MS;
    attempts.set(key, a);
  },
  async clearFailures(key) {
    attempts.delete(key);
  },
};
