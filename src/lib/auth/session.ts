// Signed staff session cookie. Uses Web Crypto only, so it runs in both proxy.ts and
// server code. Format: base64url(JSON payload) + "." + base64url(HMAC-SHA256).
// Needs SESSION_SECRET (32+ characters); without it no session can be created or verified.

export const SESSION_COOKIE = "kc_staff";
export const SESSION_HOURS = 8;

export type StaffRole = "manager" | "account" | "catalog" | "order";
export type Session = { email: string; name: string; role: StaffRole; exp: number };

const roles: readonly string[] = ["manager", "account", "catalog", "order"];
const enc = new TextEncoder();
const dec = new TextDecoder();

function toB64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(s: string): Uint8Array<ArrayBuffer> {
  const padded = s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacKey(): Promise<CryptoKey | null> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function sign(data: object): Promise<string | null> {
  const key = await hmacKey();
  if (!key) return null;
  const payload = toB64Url(enc.encode(JSON.stringify(data)));
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return `${payload}.${toB64Url(new Uint8Array(sig))}`;
}

// The signed contents, or null if the signature is wrong.
async function read(token: string | undefined): Promise<unknown> {
  if (!token) return null;
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return null;
  const key = await hmacKey();
  if (!key) return null;
  try {
    // crypto.subtle.verify compares in constant time.
    const ok = await crypto.subtle.verify("HMAC", key, fromB64Url(sig), enc.encode(payload));
    if (!ok) return null;
    return JSON.parse(dec.decode(fromB64Url(payload)));
  } catch {
    return null;
  }
}

export const signSession = (session: Session) => sign(session);

export async function verifySession(token: string | undefined): Promise<Session | null> {
  const s = (await read(token)) as Partial<Session> | null;
  if (!s) return null;
  if (typeof s.email !== "string" || typeof s.name !== "string" || typeof s.exp !== "number") return null;
  if (typeof s.role !== "string" || !roles.includes(s.role)) return null;
  if (s.exp * 1000 < Date.now()) return null;
  return { email: s.email, name: s.name, role: s.role as StaffRole, exp: s.exp };
}

// Customer sessions. "kind" keeps the two apart: a customer token has no staff role,
// and a staff token has no kind.
export const BUYER_COOKIE = "kc_buyer";
export const BUYER_HOURS = 12; // signed out after this long without a visit
export const BUYER_MAX_DAYS = 7; // password needed again after this, however active
export type BuyerSession = { userId: string; exp: number; since?: number };

export const signBuyer = (session: BuyerSession) => sign({ ...session, kind: "buyer" });

export async function verifyBuyer(token: string | undefined): Promise<BuyerSession | null> {
  const s = (await read(token)) as (Partial<BuyerSession> & { kind?: string }) | null;
  if (!s || s.kind !== "buyer" || typeof s.userId !== "string" || typeof s.exp !== "number") return null;
  return s.exp * 1000 < Date.now() ? null : { userId: s.userId, exp: s.exp, since: s.since };
}

// A fresh token once half of the idle time has passed, or null if none is due.
export async function renewBuyer(session: BuyerSession): Promise<string | null> {
  const now = Math.floor(Date.now() / 1000);
  if (session.exp - now > (BUYER_HOURS * 3600) / 2 || !session.since) return null;
  const exp = Math.min(now + BUYER_HOURS * 3600, session.since + BUYER_MAX_DAYS * 86400);
  return exp > session.exp ? signBuyer({ ...session, exp }) : null;
}
