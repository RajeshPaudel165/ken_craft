import { Container, PageTitle } from "@/components/ui";
import { faqs } from "@/lib/mock";

export const metadata = { title: "FAQ | KenCraft" };

export default function FaqPage() {
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "FAQ" }]} eyebrow="Help" title="Questions, answered." />
      <Container className="max-w-3xl">
        <div className="divide-y divide-hairline rounded-3xl border border-hairline">
          {faqs.map((f) => (
            <details key={f.q} className="group p-6">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
                {f.q}
                <span aria-hidden="true" className="text-accent transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </>
  );
}
