import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";

process.env.SESSION_SECRET = "test-secret-that-is-long-enough-to-be-accepted";

const session = await import("@/lib/auth/session");
const { proxy } = await import("@/proxy");
const { products, toPublic, toView } = await import("@/lib/mock");
const { certificateType } = await import("@/lib/file-type");

const now = () => Math.floor(Date.now() / 1000);
const buyer = (more = {}) => session.signBuyer({ userId: "u1", since: now(), exp: now() + 3600 * 12, ...more });
const visit = (url, cookie) => proxy(new NextRequest(url, { headers: { host: new URL(url).host, ...(cookie ? { cookie } : {}) } }));

test("a session that was tampered with or has expired is rejected", async () => {
  const good = await buyer();
  assert.equal((await session.verifyBuyer(good)).userId, "u1");
  assert.equal(await session.verifyBuyer(good.slice(0, -2) + (good.endsWith("A") ? "BB" : "AA")), null);
  assert.equal(await session.verifyBuyer(await buyer({ exp: now() - 1 })), null);
});

test("customer and staff sessions cannot stand in for each other", async () => {
  const staff = await session.signSession({ email: "a@b.test", name: "A", role: "manager", exp: now() + 60 });
  assert.equal(await session.verifyBuyer(staff), null);
  assert.equal(await session.verifySession(await buyer()), null);
});

test("sessions renew while active but never past the limit", async () => {
  assert.equal(await session.renewBuyer({ userId: "u1", since: now(), exp: now() + 3600 * 12 }), null);
  assert.ok(await session.renewBuyer({ userId: "u1", since: now() - 3600 * 11, exp: now() + 3600 }));
  const atLimit = { userId: "u1", since: now() - session.BUYER_MAX_DAYS * 86400 + 600, exp: now() + 600 };
  assert.equal(await session.renewBuyer(atLimit), null);
});

test("customer pages need a sign-in", async () => {
  for (const path of ["/catalog", "/catalog/KC1001", "/cart", "/checkout", "/account/orders"]) {
    const response = await visit(`http://shop.test${path}`);
    assert.equal(new URL(response.headers.get("location")).pathname, "/sign-in", path);
  }
  const signedIn = await visit("http://shop.test/catalog", `kc_buyer=${await buyer()}; kc_cart=0`);
  assert.equal(signedIn.headers.get("location"), null);
});

test("the staff area does not exist on the public address, and needs a sign-in on its own", async () => {
  assert.match((await visit("http://shop.test/admin/orders")).headers.get("x-middleware-rewrite"), /_no-such-page/);
  const response = await visit("http://admin.shop.test/admin/orders", `kc_buyer=${await buyer()}`);
  assert.match(response.headers.get("location"), /\/admin\/sign-in/);
});

test("public product data carries no prices", () => {
  for (const p of products) {
    assert.ok(!JSON.stringify(toPublic(p)).includes('"price"'), p.style);
    assert.equal(toView(p).from, undefined);
    assert.equal(toView(p).quickSku, undefined);
  }
});

test("certificates are judged by their contents, not their name", () => {
  assert.equal(certificateType(Buffer.from("%PDF-1.7 ...")).extension, "pdf");
  assert.equal(certificateType(Buffer.from("<svg onload=alert(1)>")), null);
  assert.equal(certificateType(Buffer.from("MZ executable")), null);
});
