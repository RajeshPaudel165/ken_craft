import { markHandledAction } from "@/app/admin/(panel)/messages/actions";
import { ResetLink } from "@/components/ResetLink";
import { btnDark } from "@/components/ui";
import { requireSection } from "@/lib/auth/guard";
import { listMessages } from "@/lib/messages";

export const metadata = { title: "Messages | KenCraft staff" };

const when = (d: Date) => d.toISOString().slice(0, 16).replace("T", " ");

export default async function MessagesPage() {
  await requireSection("messages");
  const { open, handled } = await listMessages();
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
      <p className="mt-1 text-sm text-muted">Contact form messages and password reset requests. Oldest first.</p>
      {open.length === 0 && <p className="mt-6 rounded-3xl bg-white p-6 text-sm text-muted">Nothing is waiting.</p>}
      <ul className="mt-6 space-y-4">
        {open.map((m) => (
          <li key={m.id} className="rounded-3xl bg-white p-7 text-sm">
            <p className="text-xs text-muted">{when(m.createdAt)} UTC</p>
            <h2 className="mt-1 font-semibold">{m.kind === "reset" ? "Password reset requested" : m.name}</h2>
            <p><a href={`mailto:${encodeURIComponent(m.email)}`} className="text-accent">{m.email}</a></p>
            {m.body && <p className="mt-3 whitespace-pre-wrap break-words">{m.body}</p>}
            {m.kind === "reset" && <div className="mt-4"><ResetLink email={m.email} /></div>}
            <form action={markHandledAction} className="mt-4">
              <input type="hidden" name="id" value={m.id} />
              <button className={btnDark}>Mark as done</button>
            </form>
          </li>
        ))}
      </ul>
      {handled.length > 0 && (
        <details className="mt-8 text-sm">
          <summary className="cursor-pointer text-muted">Recently done ({handled.length})</summary>
          <ul className="mt-3 space-y-2">
            {handled.map((m) => (
              <li key={m.id} className="rounded-2xl bg-white p-4 text-xs">
                {when(m.createdAt)} · {m.email} · {m.kind === "reset" ? "password reset" : m.body?.slice(0, 80)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
