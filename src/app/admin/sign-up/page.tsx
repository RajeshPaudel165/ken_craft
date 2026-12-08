import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { StaffSignUpForm } from "@/components/StaffSignUpForm";
import { getStaff } from "@/lib/auth/guard";
import { signUpAvailable } from "@/lib/auth/store";
import { authConfigured } from "@/lib/auth/staff";

export const metadata = { title: "Request staff access | KenCraft" };

export default function StaffSignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6 py-10">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8">
        <p className="text-sm font-bold tracking-[0.25em]">
          KENCRAFT <span className="text-[9px] font-normal tracking-normal text-muted">staff</span>
        </p>
        <h1 className="mt-6 text-2xl font-bold">Request staff access</h1>
        <p className="mt-1 text-xs text-muted">A manager has to approve your request before you can sign in.</p>

        <Suspense fallback={<p className="mt-6 text-sm text-muted">Loading…</p>}>
          <SignUpBody />
        </Suspense>

        <p className="mt-6 text-xs">
          <Link href="/admin/sign-in" className="text-accent">‹ Staff sign in</Link>
        </p>
      </div>
    </main>
  );
}

async function SignUpBody() {
  await connection(); // settings are read per request, not at build time
  if (await getStaff()) redirect("/admin");
  if (!authConfigured() || !signUpAvailable()) {
    return (
      <p role="status" className="mt-6 rounded-xl bg-[#fff4d6] p-3 text-xs text-[#7a5a00]">
        Sign-up is not available on this server yet. Ask your manager to create your account.
      </p>
    );
  }
  return <StaffSignUpForm />;
}
