import Link from "next/link";
import { btnGhost, inputCls, StatusBadge } from "@/components/ui";
import { requireSection } from "@/lib/auth/guard";
import { buyersAvailable, listApplications } from "@/lib/buyers";

export const metadata = { title: "Accounts | KenCraft staff" };

export default async function AccountsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requireSection("accounts");
  const { q = "", status = "" } = await searchParams;
  const needle = String(q).trim().toLowerCase();
  const all = buyersAvailable() ? await listApplications() : [];
  const applications = all.filter(
    (a) => (!status || a.status === status) && (!needle || [a.company, a.contact, a.email, a.phone, a.city].some((v) => v?.toLowerCase().includes(needle))),
  );
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Accounts</h1>
      <p className="mt-1 text-sm text-muted">Review wholesale applications. Account staff and managers only.</p>
      <form role="search" className="mt-5 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} aria-label="Search accounts" placeholder="Company, contact, email or city" className={`${inputCls} !w-80`} />
        <select name="status" defaultValue={status} aria-label="Status" className={`${inputCls} !w-40`}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="declined">Declined</option>
        </select>
        <button className={btnGhost}>Filter</button>
      </form>
      {applications.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-white p-6 text-sm text-muted">
          {buyersAvailable() ? (all.length ? "No accounts match." : "No applications yet.") : "Customer applications need a database (set DATABASE_URL)."}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs text-muted">
              <tr><th className="p-4">Company</th><th className="p-4">Contact</th><th className="p-4">Location</th><th className="p-4">Submitted</th><th className="p-4">Status</th></tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a.id} className="border-t border-hairline">
                  <td className="p-4"><Link href={`/admin/accounts/${a.id}`} className="font-medium text-accent">{a.company}</Link></td>
                  <td className="p-4">{a.contact}</td>
                  <td className="p-4">{[a.city, a.state].filter(Boolean).join(", ")}</td>
                  <td className="p-4">{a.submitted.toISOString().slice(0, 10)}</td>
                  <td className="p-4"><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
