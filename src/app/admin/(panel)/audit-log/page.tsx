import { requireSection } from "@/lib/auth/guard";
import { auditEntries } from "@/lib/mock";

export const metadata = { title: "Audit log | KenCraft staff" };

export default async function AuditLogPage() {
  await requireSection("audit");
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Audit log</h1>
      <p className="mt-1 text-sm text-muted">Approvals, catalog changes, certificate views and order printing. Entries cannot be edited or deleted.</p>
      <div className="mt-6 overflow-hidden rounded-3xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs text-muted">
            <tr><th className="p-4">When</th><th className="p-4">Who</th><th className="p-4">Action</th><th className="p-4">Record</th></tr>
          </thead>
          <tbody>
            {auditEntries.map((e, i) => (
              <tr key={i} className="border-t border-hairline">
                <td className="p-4 text-xs text-muted">{e.at}</td>
                <td className="p-4">{e.who}</td>
                <td className="p-4">{e.action}</td>
                <td className="p-4">{e.record}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
