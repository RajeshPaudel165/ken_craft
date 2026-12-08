// Figures for the sales page. Plain functions over orders that are already loaded.

type Order = { accountId: string; date: string; total: number; status: string };
type Line = { sku: string; name: string; qty: number; price: number };

const sum = (orders: Order[]) => ({ count: orders.length, total: Math.round(orders.reduce((n, o) => n + o.total * 100, 0)) / 100 });

// Months as "2026-12". Dates are "2026-12-08".
export function monthTotals(orders: Order[], today: string) {
  const real = orders.filter((o) => o.status !== "Cancelled");
  const month = today.slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const previous = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
  return { thisMonth: sum(real.filter((o) => o.date.startsWith(month))), lastMonth: sum(real.filter((o) => o.date.startsWith(previous))) };
}

export function bestSellers(lines: Line[], limit = 10) {
  const bySku = new Map<string, { sku: string; name: string; qty: number; value: number }>();
  for (const l of lines) {
    const row = bySku.get(l.sku) ?? { sku: l.sku, name: l.name, qty: 0, value: 0 };
    row.qty += l.qty;
    row.value = Math.round((row.value + l.qty * l.price) * 100) / 100;
    bySku.set(l.sku, row);
  }
  return [...bySku.values()].sort((a, b) => b.qty - a.qty || b.value - a.value).slice(0, limit);
}

// Approved customers with no order in the last `days` days; longest quiet first.
export function quietCustomers<T extends { id: string }>(customers: T[], orders: Order[], today: string, days = 60) {
  const cutoff = new Date(Date.parse(today) - days * 86_400_000).toISOString().slice(0, 10);
  return customers
    .map((c) => ({ ...c, last: orders.filter((o) => o.accountId === c.id && o.status !== "Cancelled").map((o) => o.date).sort().at(-1) }))
    .filter((c) => !c.last || c.last < cutoff)
    .sort((a, b) => (a.last ?? "").localeCompare(b.last ?? ""));
}
