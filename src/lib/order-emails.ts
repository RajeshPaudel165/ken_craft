// Server only. The messages sent about an order.
import { sendEmail } from "./email";
import { findOrder, markEmailed } from "./orders";

type Order = NonNullable<Awaited<ReturnType<typeof findOrder>>>;

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
// SITE_URL comes from settings, never from the request, so a link cannot be spoofed.
const link = (o: Order) =>
  process.env.SITE_URL ? `\nView your order: ${new URL(`/account/orders/${o.number}`, process.env.SITE_URL)}\n` : "";

export async function sendOrderPlaced(number: number) {
  const o = await findOrder(String(number));
  if (!o) return;
  const lines = o.lines.map((l) => `  ${l.qty} x ${l.name} (${l.sku}) at ${usd(l.price)}`).join("\n");
  const summary = `Order number: #${o.number}\nTracking ID: ${o.trackingId}\nPayment terms: ${o.term}\n\n${lines}\n\nTotal: ${usd(o.total)}\n`;

  const sent = await sendEmail(
    o.email,
    `Your KenCraft order #${o.number} has been placed`,
    `Hello ${o.contact},\n\nWe have received your order.\n\n${summary}${link(o)}\nWe will follow up about shipping and payment.\n\nKenCraft`,
  );
  if (sent) await markEmailed(number);
  // Optional copy to the office.
  if (process.env.ORDERS_EMAIL) await sendEmail(process.env.ORDERS_EMAIL, `New order #${o.number} from ${o.company}`, summary);
}

export async function sendOrderShipped(number: number) {
  const o = await findOrder(String(number));
  if (!o || !o.notifyShipping) return false;
  return sendEmail(
    o.email,
    `Your KenCraft order #${o.number} has shipped`,
    `Hello ${o.contact},\n\nYour order #${o.number} (tracking ID ${o.trackingId}) is on its way.\n\n${o.carrier}: ${o.carrierTracking}\n${link(o)}\nKenCraft`,
  );
}
