import { requireSection } from "@/lib/auth/guard";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewControls } from "@/components/ReviewControls";
import { getApplication } from "@/lib/data/accounts";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AccountReviewPage({ params }: PageProps<"/admin/accounts/[id]">) {
  await requireSection("accounts");
  const { id } = await params;
  const app = uuid.test(id) ? await getApplication(id) : undefined;
  if (!app) notFound();
  const { account, users, addresses } = app;
  const contact = users[0];
  const a = addresses[0];

  return (
    <div className="max-w-3xl">
      <Link href="/admin/accounts" className="text-xs text-accent">‹ All accounts</Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{account.companyName}</h1>
      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-3xl bg-white p-7 text-sm">
        <div><dt className="text-xs text-muted">Contact</dt><dd>{contact?.name ?? "-"}</dd></div>
        <div><dt className="text-xs text-muted">Email</dt><dd>{contact?.email ?? "-"}</dd></div>
        <div><dt className="text-xs text-muted">Phone</dt><dd>{account.phone ?? "-"}</dd></div>
        <div><dt className="text-xs text-muted">Resale / Tax ID</dt><dd>{account.taxId ?? "-"}</dd></div>
        <div className="col-span-2"><dt className="text-xs text-muted">Business address</dt><dd>{a ? `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}, ${a.country}` : "-"}</dd></div>
        <div><dt className="text-xs text-muted">Submitted</dt><dd>{account.createdAt.toISOString().slice(0, 10)}</dd></div>
        <div><dt className="text-xs text-muted">Mailing list</dt><dd>{account.mailingList ? "Yes" : "No"}</dd></div>
      </dl>
      <div className="mt-6">
        <ReviewControls id={account.id} initial={account.status} initialTerms={account.allowedTerms} />
      </div>
    </div>
  );
}
