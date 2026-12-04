import { DemoForm } from "@/components/DemoForm";
import { btnPrimary, Field } from "@/components/ui";

export const metadata = { title: "Staff sign in | KenCraft" };

export default function StaffSignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8">
        <p className="text-sm font-bold tracking-[0.25em]">KENCRAFT <span className="text-[9px] font-normal tracking-normal text-muted">staff</span></p>
        <h1 className="mt-6 text-2xl font-bold">Staff sign in</h1>
        <DemoForm next="/admin" className="mt-6 space-y-4">
          <Field label="Email" name="email" type="email" required autoComplete="username" />
          <Field label="Password" name="password" type="password" required autoComplete="current-password" />
          <Field label="Authentication code" name="code" required autoComplete="one-time-code" hint="From your authenticator app. Required for all staff." />
          <button className={`${btnPrimary} w-full`}>Sign in</button>
        </DemoForm>
      </div>
    </main>
  );
}
