import Image from "next/image";
import { AccountForm } from "@/components/auth/AccountForm";
import { Breadcrumbs } from "@/components/ui";
import { googleEnabled } from "@/lib/auth/providers";

export const metadata = { title: "Sign in | KenCraft" };

export default function SignInPage() {
  return <div className="mx-auto max-w-6xl px-6 pb-24 pt-10">
    <Breadcrumbs crumbs={[{ label: "Home", href: "/" }, { label: "Sign in" }]} />
    <div className="mt-8 grid overflow-hidden rounded-[2rem] border border-hairline lg:grid-cols-2">
      <aside className="relative hidden min-h-[640px] bg-surface lg:block">
        <Image src="/photos/ring-pedestal-cream.jpg" alt="Sterling silver jewelry on a sculptural display" fill sizes="50vw" className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-white"><p className="text-xs uppercase tracking-[0.2em]">KenCraft · Since 1984</p><h2 className="mt-4 font-serif text-4xl leading-tight">A lasting connection.<br /><span className="italic">A little more brilliance.</span></h2><p className="mt-4 max-w-sm text-sm leading-6 text-white/80">Sterling silver collections, thoughtfully selected for your business.</p></div>
      </aside>
      <section className="px-6 py-10 sm:p-12 lg:py-16">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">Your wholesale account</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Welcome back.</h1>
        <p className="mb-8 mt-3 text-sm leading-6 text-muted">Sign in with your email and password. Approved accounts can access wholesale pricing and ordering.</p>
        <AccountForm mode="login" google={googleEnabled} />
      </section>
    </div>
  </div>;
}
