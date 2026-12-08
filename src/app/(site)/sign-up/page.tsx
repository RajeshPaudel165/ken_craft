import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AccountForm } from "@/components/auth/AccountForm";
import { Breadcrumbs } from "@/components/ui";
import { getBuyerSession } from "@/lib/auth/buyer";
import { googleEnabled } from "@/lib/auth/providers";

export const metadata = { title: "Customer registration | KenCraft" };

export default function SignUpPage() {
  return <div className="mx-auto max-w-6xl px-6 pb-24 pt-10">
    <Breadcrumbs crumbs={[{ label: "Home", href: "/" }, { label: "Customer registration" }]} />
    <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
      <aside className="lg:sticky lg:top-28">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">Become a wholesale partner</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Good business.<br /><span className="serif-italic font-normal">Beautiful beginnings.</span></h1>
        <p className="mt-5 text-sm leading-7 text-muted">Create your KenCraft account and introduce us to your business. Please enter your details for future updates on our product range.</p>
        <div className="mt-8 space-y-5 border-y border-hairline py-7">
          {[["01", "Tell us about your business", "Add your company, contact details, and business address."], ["02", "Send your resale certificate", "Email sales@kencraft.com so our team can validate your registration."], ["03", "Explore wholesale collections", "Pricing and ordering become available after approval."]].map(([number, title, description]) => <div key={number} className="flex gap-4"><span className="text-xs font-semibold text-accent">{number}</span><div><h2 className="text-sm font-semibold">{title}</h2><p className="mt-1 text-xs leading-6 text-muted">{description}</p></div></div>)}
        </div>
        <p className="mt-6 text-xs leading-6 text-muted">Already a customer? <Link href="/sign-in" className="font-medium text-accent hover:underline">Sign in to your account ›</Link></p>
      </aside>
      <section aria-labelledby="registration-title"><h2 id="registration-title" className="mb-6 text-2xl font-semibold tracking-tight">Customer registration</h2><Suspense fallback={<p className="text-sm text-muted">Loading…</p>}><RegistrationForm /></Suspense></section>
    </div>
  </div>;
}

// Signed in without business details (new Google user): finish the application.
// Signed in with an application already: nothing to fill in here.
async function RegistrationForm() {
  const session = await getBuyerSession();
  if (session?.buyer) redirect(session.buyer.status === "approved" ? "/catalog" : "/apply/submitted");
  if (session) return <AccountForm mode="complete" email={session.email} />;
  return <AccountForm mode="signup" google={googleEnabled} />;
}
