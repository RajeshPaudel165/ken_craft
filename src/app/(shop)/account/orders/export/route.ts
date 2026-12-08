import { requireBuyer } from "@/lib/buyer-auth";
import { csvCell, customerStatus } from "@/lib/customer";
import { findOrder, listOrders } from "@/lib/orders";

// One row per item, for the customer's own bookkeeping.
export async function GET() {
  const buyer = await requireBuyer();
  const orders = (await listOrders(buyer.accountId)).slice(0, 500);
  const rows: (string | number | null | undefined)[][] = [["order", "date", "status", "po_number", "tracking_id", "sku", "item", "quantity", "unit_price", "line_total"]];
  for (const o of orders) {
    const full = await findOrder(String(o.number), buyer.accountId);
    for (const l of full?.lines ?? []) {
      rows.push([o.number, o.date, customerStatus(o.status), o.poNumber, o.trackingId, l.sku, l.name, l.qty, l.price.toFixed(2), (l.qty * l.price).toFixed(2)]);
    }
  }
  return new Response(rows.map((r) => r.map(csvCell).join(",")).join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="kencraft-orders.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
