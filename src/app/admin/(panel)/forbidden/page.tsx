import Link from "next/link";
import { adminSections, roleLabel } from "@/lib/auth/access";
import { requireStaff } from "@/lib/auth/guard";
import { btnDark } from "@/components/ui";

export const metadata = { title: "No access | KenCraft staff" };

export default async function ForbiddenPage() {
  const session = await requireStaff();
  const allowed = adminSections.filter((s) => (s.roles as readonly string[]).includes(session.role) && s.key !== "dashboard");
  return (
    <div className="max-w-lg rounded-3xl bg-white p-8">
      <h1 className="text-2xl font-bold">You don&apos;t have access to that section.</h1>
      <p className="mt-2 text-sm text-muted">
        Your role is <strong>{roleLabel[session.role]}</strong>.{" "}
        {allowed.length > 0
          ? `You can open: ${allowed.map((s) => s.label).join(", ")}.`
          : "Ask a manager if you need more access."}
      </p>
      <Link href="/admin" className={`${btnDark} mt-6`}>Back to dashboard</Link>
    </div>
  );
}
