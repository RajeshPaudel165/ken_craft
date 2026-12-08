import assert from "node:assert/strict";
import { test } from "node:test";

const { bestSellers, monthTotals, quietCustomers } = await import("@/lib/sales");
const { dueDate } = await import("@/lib/customer");
const { parseImport } = await import("@/lib/product-input");

const orders = [
  { accountId: "a", date: "2026-12-02", total: 100.1, status: "Submitted" },
  { accountId: "a", date: "2026-12-05", total: 200.2, status: "Cancelled" },
  { accountId: "b", date: "2026-09-01", total: 50, status: "Shipped" },
  { accountId: "a", date: "2026-11-30", total: 10, status: "Shipped" },
];

test("totals leave out cancelled orders and cross the year correctly", () => {
  assert.deepEqual(monthTotals(orders, "2026-12-08"), { thisMonth: { count: 1, total: 100.1 }, lastMonth: { count: 1, total: 10 } });
  assert.equal(monthTotals([{ accountId: "a", date: "2025-12-20", total: 5, status: "Shipped" }], "2026-01-03").lastMonth.total, 5);
});

test("best sellers and quiet customers", () => {
  const lines = [{ sku: "X", name: "x", qty: 2, price: 1.1 }, { sku: "Y", name: "y", qty: 3, price: 1 }, { sku: "X", name: "x", qty: 2, price: 1.1 }];
  assert.deepEqual(bestSellers(lines).map((r) => [r.sku, r.qty, r.value]), [["X", 4, 4.4], ["Y", 3, 3]]);
  assert.deepEqual(quietCustomers([{ id: "a" }, { id: "b" }, { id: "c" }], orders, "2026-12-08").map((c) => c.id), ["c", "b"]);
});

test("invoice due dates", () => {
  assert.equal(dueDate("Net 30", "2026-12-08"), "2027-01-07");
  assert.equal(dueDate("Net 45", undefined), "45 days after shipping");
  assert.equal(dueDate("COD", "2026-12-08"), "On delivery");
});

test("a sheet may set stock, and one without the column leaves it alone", () => {
  const head = ["style_number", "name", "department", "sku", "wholesale_price"];
  const row = ["S1", "Ring", "Ladies Rings", "S1-A", "5"];
  assert.equal(parseImport([head, row]).products[0].variants[0].stock, undefined);
  assert.equal(parseImport([[...head, "stock"], [...row, "Out of Stock"]]).products[0].variants[0].stock, "out");
  assert.equal(parseImport([[...head, "stock"], [...row, "maybe"]]).errors.length, 1);
});
