import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { StaffSignInForm } from "@/components/StaffSignInForm";
import { getStaff } from "@/lib/auth/guard";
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

        <p className="mt-6 flex justify-between text-xs">
          <Link href="/" className="text-accent">‹ Back to site</Link>
          <Link href="/sign-in" className="text-accent">Buyer sign in ›</Link>
        </p>
      </div>
    </main>
  );
}

async function SignInBody({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  // Already signed in: go straight to the dashboard.
  if (await getStaff()) redirect("/admin");
  return <StaffSignInForm next={typeof next === "string" ? next : ""} configured={authConfigured()} />;
}
