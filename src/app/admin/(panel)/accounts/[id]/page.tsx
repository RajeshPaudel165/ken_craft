import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ResetLink } from "@/components/ResetLink";
import { ReviewControls } from "@/components/ReviewControls";
import { requireSection } from "@/lib/auth/guard";
import { buyersAvailable, findApplication, findCertificate, paymentTerms } from "@/lib/buyers";

export default async function AccountReviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSection("accounts");
  const { id } = await params;
  const a = buyersAvailable() && z.string().uuid().safeParse(id).success ? await findApplication(id) : undefined;
  if (!a) notFound();

  const certificate = await findCertificate(a.id);
  const details = [
    ["Contact", a.contact],
    ["Email", a.email],
    ["Phone", a.phone],
    ["Resale / Tax ID", a.taxId],
    ["Address", [a.line1, a.city, a.state, a.postalCode, a.country].filter(Boolean).join(", ")],
    ["Submitted", a.submitted.toISOString().slice(0, 10)],
    ["Mailing list", a.mailingList ? "Yes" : "No"],
  ];

  return (
    <div className="max-w-3xl">
      <Link href="/admin/accounts" className="text-xs text-accent">‹ All accounts</Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{a.company}</h1>
      <dl className="mt-6 grid grid-cols-2 gap-4 rounded-3xl bg-white p-7 text-sm">
        {details.map(([label, value]) => (
          <div key={label}><dt className="text-xs text-muted">{label}</dt><dd className="break-words">{value || "-"}</dd></div>
        ))}
      </dl>
      <section className="mt-6 rounded-3xl bg-white p-7 text-sm">
        <h2 className="font-semibold">Resale certificate</h2>
        {certificate ? (
          <p className="mt-2">
            {/* A plain link: opening it is recorded, so it must not be loaded ahead of time. */}
            <a href={`/admin/certificates/${a.id}`} className="text-accent">Download certificate</a>{" "}
            <span className="text-xs text-muted">uploaded {certificate.uploadedAt.toISOString().slice(0, 10)}</span>
          </p>
        ) : (
          <p className="mt-2 text-muted">None uploaded. Check whether it arrived by email before approving.</p>
        )}
      </section>
      {a.status === "approved" && (
        <section className="mt-6 rounded-3xl bg-white p-7">
          <ResetLink email={a.email} />
        </section>
      )}
      <div className="mt-6">
        <ReviewControls key={a.status} id={a.id} status={a.status} terms={a.terms} reason={a.declineReason ?? ""} termLabels={paymentTerms} />
      </div>
    </div>
  );
}
