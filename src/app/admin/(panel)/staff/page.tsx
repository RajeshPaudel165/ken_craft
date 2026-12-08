import { removeStaffAction, setRoleAction } from "@/app/admin/actions";
import { btnDark, btnGhost, inputCls } from "@/components/ui";
import { roleLabel } from "@/lib/auth/access";
import { requireSection } from "@/lib/auth/guard";
import type { StaffRole } from "@/lib/auth/session";
import { loadStaff } from "@/lib/auth/staff";
import { staffStore } from "@/lib/auth/store";

export const metadata = { title: "Staff | KenCraft staff" };

const roles = Object.keys(roleLabel) as StaffRole[];
const selectCls = `${inputCls} !w-40 !py-2`;

export default async function StaffPage() {
  const session = await requireSection("staff");
  const requests = await (await staffStore()).list();
  const waiting = requests.filter((r) => r.status === "pending");
  const setup = loadStaff();
  const team = [
    ...setup.map((s) => ({ id: null, name: s.name, email: s.email, role: s.role })),
    ...requests
      .filter((r) => r.status === "approved" && !setup.some((s) => s.email.toLowerCase() === r.email.toLowerCase()))
      .map((r) => ({ id: r.id, name: r.name, email: r.email, role: r.role! })),
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Staff</h1>
      <p className="mt-1 text-sm text-muted">Managers only. Check you know the person before approving: anyone can type any name or email.</p>

      <h2 className="mt-8 text-lg font-semibold">Waiting for approval ({waiting.length})</h2>
      {waiting.length === 0 ? (
        <p className="mt-3 rounded-3xl bg-white p-5 text-sm text-muted">No requests waiting.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {waiting.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-5">
              <div>
                <p className="text-sm font-medium">{r.name}</p>
                <p className="text-xs text-muted">{r.email} · asked {r.createdAt.slice(0, 10)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <form action={setRoleAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={r.id} />
                  <select name="role" required defaultValue="" aria-label={`Role for ${r.name}`} className={selectCls}>
                    <option value="" disabled>Choose role</option>
                    {roles.map((role) => <option key={role} value={role}>{roleLabel[role]}</option>)}
                  </select>
                  <button className={btnDark}>Approve</button>
                </form>
                <form action={removeStaffAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className={btnGhost}>Decline</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-8 text-lg font-semibold">Team</h2>
      <div className="mt-3 overflow-x-auto rounded-3xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs text-muted">
            <tr><th className="p-4">Name</th><th className="p-4">Email</th><th className="p-4">Role</th><th className="p-4">Access</th></tr>
          </thead>
          <tbody>
            {team.map((s) => {
              const you = s.email.toLowerCase() === session.email.toLowerCase();
              // Command-line accounts and your own row cannot be changed here.
              const editable = s.id !== null && !you;
              return (
                <tr key={s.email} className="border-t border-hairline">
                  <td className="p-4 font-medium">{s.name}</td>
                  <td className="p-4">{s.email}</td>
                  <td className="p-4">
                    {editable ? (
                      // Keyed by role so the select shows the saved value after a change.
                      <form key={s.role} action={setRoleAction} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={s.id!} />
                        <select name="role" defaultValue={s.role} aria-label={`Role for ${s.name}`} className={selectCls}>
                          {roles.map((role) => <option key={role} value={role}>{roleLabel[role]}</option>)}
                        </select>
                        <button className="text-xs text-accent underline">Save</button>
                      </form>
                    ) : (
                      roleLabel[s.role]
                    )}
                  </td>
                  <td className="p-4">
                    {editable ? (
                      <form action={removeStaffAction}>
                        <input type="hidden" name="id" value={s.id!} />
                        <button className="text-xs text-[#9b2c1f] underline">Remove</button>
                      </form>
                    ) : (
                      <span className="text-xs text-muted">{you ? "You" : "Set up by command"}</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
