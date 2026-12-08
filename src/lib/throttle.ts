// Server only. Limits how often one address can use a public form: five tries in 15 minutes.
import { headers } from "next/headers";
import { staffStore } from "./auth/store";

export async function tooMany(what: string): Promise<boolean> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const key = `${what}|${ip}`;
  const limit = await staffStore();
  if (await limit.isLocked(key)) return true;
  await limit.recordFailure(key);
  return false;
}
