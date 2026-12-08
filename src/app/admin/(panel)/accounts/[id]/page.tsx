import { requireSection } from "@/lib/auth/guard";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewControls } from "@/components/ReviewControls";
import { applications } from "@/lib/mock";

type Params = { id: string };

export function generateStaticParams(): Params[] {
  return applications.map((a) => ({ id: a.id }));
}

export default async function AccountReviewPage({ params }: { params: Promise<Params> }) {
  await requireSection("accounts");
  const { id } = await params;
  const a = applications.find((x) => x.id === id);
  if (!a) notFound();

  return (
    <div className="max-w-3xl">
      <Link href="/admin/accounts" className="text-xs text-accent">‹ All accounts</Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{a.company}</h1>
      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-3xl bg-white p-7 text-sm">
        <div><dt className="text-xs text-muted">Contact</dt><dd>{a.contact}</dd></div>
        <div><dt className="text-xs text-muted">Email</dt><dd>{a.email}</dd></div>
        <div><dt className="text-xs text-muted">Phone</dt><dd>{a.phone}</dd></div>
        <div><dt className="text-xs text-muted">Location</dt><dd>{a.city}</dd></div>
        <div><dt className="text-xs text-muted">Submitted</dt><dd>{a.submitted}</dd></div>
      </dl>
      <div className="mt-6">
        <ReviewControls initial={a.status} certificate={a.certificate} />
      </div>
    </div>
  );
}
