import { requireSection } from "@/lib/auth/guard";
import { inputCls } from "@/components/ui";
import { staffMembers } from "@/lib/mock";

export const metadata = { title: "Staff | KenCraft staff" };

const roles = ["manager", "account", "catalog", "order"];

export default async function StaffPage() {
  await requireSection("staff");
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Staff</h1>
      <p className="mt-1 text-sm text-muted">Managers only. Each person has one role. Role changes are logged, and nobody can change their own role.</p>
      <div className="mt-6 overflow-hidden rounded-3xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs text-muted">
            <tr><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Role</th></tr>
          </thead>
          <tbody>
            {staffMembers.map((s) => (
              <tr key={s.id} className="border-t border-hairline">
                <td className="p-4 font-medium">{s.name}</td>
                <td className="p-4">{s.email}</td>
                <td className="p-4">
                  <select aria-label={`Role for ${s.name}`} defaultValue={s.role} className={`${inputCls} !w-40 !py-2`}>
                    {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
