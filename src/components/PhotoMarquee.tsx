import Image from "next/image";

// Two rows of the stock photos drifting in opposite directions. Decorative, so
// the whole thing is hidden from assistive tech. CSS lives in globals.css.
const rowA = [
  "ring-sapphire-white",
  "hoops-blue",
  "cz-wreath-black",
  "larimar-pendant",
  "chain-links-grey",
  "ring-pedestal-cream",
] as const;

const rowB = [
  "bracelet-hearts-white",
  "ring-cluster-dark",
  "pendant-chain-white",
  "ring-stones-white",
  "larimar-pendant",
  "hoops-blue",
] as const;

function Row({ files, reverse = false, seconds }: { files: readonly string[]; reverse?: boolean; seconds: number }) {
  // The list is doubled so the track can loop by moving exactly half its width.
  const loop = [...files, ...files];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track" data-reverse={reverse ? "" : undefined} style={{ ["--dur" as string]: `${seconds}s` }}>
        {loop.map((f, i) => (
          <div key={`${f}-${i}`} className="relative mr-4 h-56 w-44 shrink-0 overflow-hidden rounded-3xl bg-surface sm:h-64 sm:w-52">
            <Image src={`/photos/${f}.jpg`} alt="" fill sizes="208px" className="object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PhotoMarquee() {
  return (
    <section className="overflow-hidden pt-28">
      <div className="mx-auto max-w-6xl px-6">
        <h2 data-split className="text-4xl font-bold tracking-tight md:text-5xl">
          Silver for every case.
        </h2>
        <p data-reveal className="mt-3 max-w-md text-sm text-muted">
          Rings, pendants, earrings, bracelets and chains. A glimpse of the line.
        </p>
      </div>
      <div className="mt-10 space-y-4">
        <Row files={rowA} seconds={70} />
        <Row files={rowB} reverse seconds={85} />
      </div>
    </section>
  );
}
