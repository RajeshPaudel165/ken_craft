// Server only. The database when DATABASE_URL is set, otherwise a local file.
import { fileStore } from "./file";
import type { StaffStore } from "./types";

export type { StaffRequest } from "./types";

export async function staffStore(): Promise<StaffStore> {
  // Imported on demand: the database module refuses to load without DATABASE_URL.
  return process.env.DATABASE_URL ? (await import("./db")).dbStore : fileStore;
}

// Serverless hosts cannot keep files, so sign-up there needs the database.
export const signUpAvailable = () => !!process.env.DATABASE_URL || !process.env.VERCEL;
