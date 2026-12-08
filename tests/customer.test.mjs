import assert from "node:assert/strict";
import { test } from "node:test";

const { canCancel, csvCell, customerStatus, parseSkuList, trackingUrl } = await import("@/lib/customer");

test("customers never see internal statuses", () => {
  assert.equal(customerStatus("Printed"), "Being prepared");
  assert.equal(customerStatus("Acknowledged"), "Being prepared");
  assert.equal(customerStatus("Submitted"), "Order placed");
  assert.equal(customerStatus("Shipped"), "Shipped");
});

test("only an order that has not been started can be cancelled", () => {
  assert.deepEqual(["Submitted", "Printed", "Shipped", "Cancelled"].map(canCancel), [true, false, false, false]);
});

test("a pasted SKU list is read line by line", () => {
  const { items, bad } = parseSkuList("KC1-7, 12\n\nKC2 x 3\nKC1-7 1\nKC3\nhello there friend\nKC4, 0");
  assert.deepEqual(items, [{ sku: "KC1-7", qty: 13 }, { sku: "KC2", qty: 3 }, { sku: "KC3", qty: 1 }]);
  assert.equal(bad.length, 2);
});

test("courier links and spreadsheet cells are safe", () => {
  assert.match(trackingUrl("UPS", "1Z&x=1"), /^https:\/\/www\.ups\.com\/.*1Z%26x%3D1$/);
  assert.equal(trackingUrl("Other", "123"), undefined);
  assert.equal(csvCell('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
});
