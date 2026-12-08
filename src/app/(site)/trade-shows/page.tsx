import Link from "next/link";
import { Container, PageTitle } from "@/components/ui";
import { tradeShows } from "@/lib/mock";

export const metadata = { title: "Trade shows | KenCraft" };

export default function TradeShowsPage() {
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Trade shows" }]} eyebrow="Meet us" title="Trade shows." sub="See the pieces in person at our booth." />
      <Container>
        {tradeShows.length === 0 && (
          <p className="rounded-3xl bg-surface p-10 text-center text-sm text-muted">
            Our next show has not been announced yet. <Link href="/contact" className="text-accent">Ask us about meeting in person ›</Link>
          </p>
        )}
        <ul className="space-y-4">
          {tradeShows.map((s) => (
            <li key={s.name} className="rounded-3xl bg-black p-10 text-white">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60">Next show</p>
              <h2 className="mt-2 text-3xl font-bold">{s.name}</h2>
              <p className="mt-2 text-sm text-white/70">{s.dates} · {s.venue} · Booth {s.booth}</p>
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
