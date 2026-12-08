import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOutBuyer } from "@/app/(site)/auth-actions";
import { btnGhost, btnPrimary, Container, PageTitle } from "@/components/ui";
import { getBuyerSession } from "@/lib/auth/buyer";

export const metadata = { title: "Application status | KenCraft" };

export default function SubmittedPage() {
  return (
    <>
      <PageTitle eyebrow="Wholesale application" title="Application status." />
      <Container className="max-w-2xl pb-24">
        <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
          <Status />
        </Suspense>
      </Container>
    </>
  );
}

async function Status() {
  const session = await getBuyerSession();
  if (!session) redirect("/sign-in");
  if (!session.buyer) redirect("/sign-up");
  if (session.buyer.status === "approved") redirect("/catalog");

  const declined = session.buyer.status === "declined";
  return (
    <div className="space-y-6 rounded-3xl border border-hairline p-8">
      <p className="text-sm font-semibold">{session.buyer.company}</p>
      {declined ? (
        <p className="text-sm leading-7">
          We weren&apos;t able to approve this application. If you think this is a mistake, email{" "}
          <a href="mailto:sales@kencraft.com" className="text-accent underline">sales@kencraft.com</a>.
        </p>
      ) : (
        <p className="text-sm leading-7">
          Thanks, we have your application. Please email your resale certificate to{" "}
          <a href="mailto:sales@kencraft.com" className="text-accent underline">sales@kencraft.com</a>. Wholesale pricing and
          ordering open up as soon as our team approves your account.
        </p>
      )}
      <div className="flex gap-3">
        <Link href="/" className={btnPrimary}>Back to the site</Link>
        <form action={signOutBuyer}><button className={btnGhost}>Sign out</button></form>
      </div>
    </div>
  );
}
