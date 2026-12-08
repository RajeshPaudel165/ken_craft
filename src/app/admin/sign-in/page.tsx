import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { StaffSignInForm } from "@/components/StaffSignInForm";
import { getStaff } from "@/lib/auth/guard";
import { publicSiteUrl } from "@/lib/auth/host";
import { authConfigured } from "@/lib/auth/staff";

export const metadata = { title: "Staff sign in | KenCraft" };

export default function StaffSignInPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8">
        <p className="text-sm font-bold tracking-[0.25em]">
          KENCRAFT <span className="text-[9px] font-normal tracking-normal text-muted">staff</span>
        </p>
        <h1 className="mt-6 text-2xl font-bold">Staff sign in</h1>
        <p className="mt-1 text-xs text-muted">For KenCraft team members. Buyers sign in on the main site.</p>

        <Suspense fallback={<p className="mt-6 text-sm text-muted">Loading…</p>}>
          <SignInBody searchParams={searchParams} />
        </Suspense>

      </div>
    </main>
  );
}

async function SignInBody({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  // Already signed in: go straight to the dashboard.
  if (await getStaff()) redirect("/admin");
  const h = await headers();
  return (
    <>
      <StaffSignInForm next={typeof next === "string" ? next : ""} configured={authConfigured()} />
      <p className="mt-6 flex justify-between text-xs">
        <a href={publicSiteUrl(h.get("host"), h.get("x-forwarded-proto"))} className="text-accent">‹ Back to site</a>
        <Link href="/admin/sign-up" className="text-accent">Request access ›</Link>
      </p>
    </>
  );
}
