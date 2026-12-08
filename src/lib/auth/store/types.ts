import type { StaffRole } from "../session";

export type StaffRequest = {
  id: string;
  email: string; // lower case
  name: string;
  hash: string;
  createdAt: string;
  status: "pending" | "approved";
  role?: StaffRole; // set on approval
};

export const MAX_PENDING = 50;
export const MAX_FAILURES = 5;
export const LOCK_MS = 15 * 60 * 1000;

// Staff sign-ups and the wrong-password lockout. Two versions: database and local file.
export type StaffStore = {
  list(): Promise<StaffRequest[]>;
  find(email: string): Promise<StaffRequest | undefined>;
  // Never overwrites an existing person, so nobody can reset another's password.
  add(input: { email: string; name: string; hash: string }): Promise<"saved" | "exists" | "full">;
  setRole(id: string, role: StaffRole): Promise<void>; // approve, or change a role
  remove(id: string): Promise<void>; // decline, or end someone's access
  isLocked(key: string): Promise<boolean>;
  recordFailure(key: string): Promise<void>;
  clearFailures(key: string): Promise<void>;
};
