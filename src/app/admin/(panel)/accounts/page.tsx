import Link from "next/link";
import { StatusBadge } from "@/components/ui";
import { requireSection } from "@/lib/auth/guard";
import { buyersAvailable, listApplications } from "@/lib/buyers";

export const metadata = { title: "Accounts | KenCraft staff" };

export default async function AccountsPage() {
  await requireSection("accounts");
  const applications = buyersAvailable() ? await listApplications() : [];
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Accounts</h1>
      <p className="mt-1 text-sm text-muted">Review wholesale applications. Account staff and managers only.</p>
      {applications.length === 0 ? (
        <p className="mt-6 rounded-3xl bg-white p-6 text-sm text-muted">
          {buyersAvailable() ? "No applications yet." : "Customer applications need a database (set DATABASE_URL)."}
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
