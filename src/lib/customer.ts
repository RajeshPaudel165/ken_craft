// What customers see and may do. Staff keep their own, more detailed statuses.

export type CustomerStatus = "Order placed" | "Being prepared" | "Shipped" | "Cancelled";
export const customerStatuses: CustomerStatus[] = ["Order placed", "Being prepared", "Shipped", "Cancelled"];

export function customerStatus(status: string): CustomerStatus {
  if (status === "Shipped" || status === "Cancelled") return status;
  return status === "Submitted" ? "Order placed" : "Being prepared";
}

// Only until staff start preparing it.
export const canCancel = (status: string) => status === "Submitted";

export function trackingUrl(carrier: string | null, number: string | null) {
  const pages: Record<string, string> = {
    UPS: "https://www.ups.com/track?tracknum=",
    USPS: "https://tools.usps.com/go/TrackConfirmAction?tLabels=",
    FedEx: "https://www.fedex.com/fedextrack/?trknbr=",
    DHL: "https://www.dhl.com/us-en/home/tracking.html?tracking-id=",
  };
  const page = carrier ? pages[carrier] : undefined;
  return page && number ? page + encodeURIComponent(number) : undefined;
}

// A pasted list: one item per line, SKU then quantity ("KC1002-7, 12"). Quantity defaults to 1.
export function parseSkuList(text: string) {
  const wanted = new Map<string, number>();
  const bad: string[] = [];
  for (const line of text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 100)) {
    const match = line.match(/^([A-Za-z0-9][A-Za-z0-9._+-]{0,39})(?:[\s,;x*]+(\d{1,5}))?$/);
    const qty = Number(match?.[2] ?? 1);
    if (!match || qty < 1 || qty > 10_000) bad.push(line.slice(0, 60));
    else wanted.set(match[1], Math.min(10_000, (wanted.get(match[1]) ?? 0) + qty));
  }
  return { items: [...wanted].map(([sku, qty]) => ({ sku, qty })), bad };
}

// A CSV cell. A leading =, +, - or @ would run as a formula when opened in a spreadsheet.
export function csvCell(value: string | number | null | undefined) {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export const stockLabel = { made: "Made to order", out: "Out of stock" } as const;

// When an invoice falls due: counted from the day it shipped.
export function dueDate(term: string, shippedOn: string | undefined) {
  if (term === "COD") return "On delivery";
  const days = Number(term.match(/^Net (\d+)$/)?.[1]);
  if (!days) return term;
  if (!shippedOn) return `${days} days after shipping`;
  return new Date(Date.parse(shippedOn) + days * 86_400_000).toISOString().slice(0, 10);
}
