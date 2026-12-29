import Image from "next/image";
import Link from "next/link";
import { Container, PageTitle } from "@/components/ui";
import { tradeShows } from "@/lib/mock";

export const metadata = { title: "2026 Trade Shows | KenCraft" };

export default function TradeShowsPage() {
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Trade Shows" }]} eyebrow="Miami · Las Vegas" title="2026 trade shows." sub="Browse our 2026 show calendar and booth locations." />
      <Container>
        <ol className="grid gap-6 lg:grid-cols-2">
          {tradeShows.map(s => (
            <li key={s.dates} className="overflow-hidden rounded-3xl border border-[#dce6e9]">
              <div className="flex items-center justify-between gap-2 bg-[#123344] px-6 py-5 text-white">
                <p className="text-sm font-medium">{s.dates}, 2026</p>
                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${s.booth ? "bg-cyan-100 text-[#123344]" : "bg-orange-100 text-orange-900"}`}>
                  {s.booth ? `Booth #${s.booth}` : "Not attending"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 p-6 sm:p-8">
                <div>
                  <h2 className="text-5xl font-bold tracking-tight">{s.name}</h2>
                  <p className="serif-italic mt-2 text-xl text-[#23617a]">{s.city}</p>
                  <p className="mt-6 text-sm">{s.venue}</p>
                  <p className="mt-2 text-xs text-muted">{s.services}</p>
                </div>
                <Image src={`/shows/${s.photo}.jpg`} width={170} height={170} alt="" className="w-[37%] max-w-[170px] rounded-2xl" />
              </div>
            </li>
          ))}
        </ol>
        <Link href="/contact" className="mt-10 inline-block text-sm font-medium text-accent">Ask about future shows ↗</Link>
      </Container>
    </>
  );
}
