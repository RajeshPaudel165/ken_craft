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

export async function signSession(session: Session): Promise<string | null> {
  const key = await hmacKey();
  if (!key) return null;
  const payload = toB64Url(enc.encode(JSON.stringify(session)));
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return `${payload}.${toB64Url(new Uint8Array(sig))}`;
}

export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return null;
  const key = await hmacKey();
  if (!key) return null;
  try {
    // crypto.subtle.verify compares in constant time.
    const ok = await crypto.subtle.verify("HMAC", key, fromB64Url(sig), enc.encode(payload));
    if (!ok) return null;
    const s = JSON.parse(dec.decode(fromB64Url(payload))) as Partial<Session>;
    if (typeof s.email !== "string" || typeof s.name !== "string" || typeof s.exp !== "number") return null;
    if (typeof s.role !== "string" || !roles.includes(s.role)) return null;
    if (s.exp * 1000 < Date.now()) return null;
    return { email: s.email, name: s.name, role: s.role as StaffRole, exp: s.exp };
  } catch {
    return null;
  }
}
