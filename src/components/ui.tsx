import Link from "next/link";
import type { ReactNode } from "react";

export const btnPrimary =
  "relative inline-flex items-center justify-center overflow-hidden rounded-full bg-accent px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#0058b0] disabled:opacity-50 before:pointer-events-none before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/30 before:to-transparent before:transition-transform before:duration-700 hover:before:translate-x-full";
export const btnDark =
  "inline-flex items-center justify-center rounded-full bg-black px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#2b2b2d]";
export const btnGhost =
  "inline-flex items-center justify-center rounded-full border border-hairline bg-white px-5 py-2.5 text-sm font-medium transition hover:bg-surface";
export const inputCls =
  "w-full rounded-xl border border-hairline bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-accent";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
              {c.href && !last ? (
                <Link href={c.href} className="transition hover:text-foreground">
                  {c.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={last ? "text-foreground" : ""}>
                  {c.label}
                </span>
              )}
              {!last && <span aria-hidden="true">›</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function PageTitle({
  eyebrow,
  title,
  sub,
  crumbs,
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  crumbs?: Crumb[];
}) {
  return (
    <header data-hero-in className="mx-auto max-w-6xl px-6 pb-8 pt-12">
      {crumbs && (
        <div className="mb-6">
          <Breadcrumbs crumbs={crumbs} />
        </div>
      )}
      {eyebrow && <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">{eyebrow}</p>}
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
      {sub && <p className="mt-3 max-w-2xl text-sm text-muted">{sub}</p>}
    </header>
  );
}

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div data-reveal className={`mx-auto max-w-6xl px-6 pb-24 ${className}`}>
      {children}
    </div>
  );
}

export function Field({
  label,
  name,
  type = "text",
  required,
  hint,
  placeholder,
  autoComplete,
  children,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
  children?: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium">
        {label}
        {required && <span className="text-accent"> *</span>}
      </span>
      {children ?? (
        <input
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={inputCls}
        />
      )}
      {hint && <span className="mt-1 block text-[11px] text-muted">{hint}</span>}
    </label>
  );
}

export function LockNote({ className = "" }: { className?: string }) {
  return (
    <p data-guest className={`flex items-center gap-1.5 text-[11px] text-muted ${className}`}>
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
      Wholesale price after approval
    </p>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const tone: Record<string, string> = {
    pending: "bg-[#fff4d6] text-[#7a5a00]",
    approved: "bg-[#dff5e3] text-[#17622b]",
    declined: "bg-[#fde4e1] text-[#9b2c1f]",
    Printed: "bg-[#dff5e3] text-[#17622b]",
    Acknowledged: "bg-[#e3eefb] text-[#0b4f9c]",
    Submitted: "bg-[#fff4d6] text-[#7a5a00]",
    Shipped: "bg-[#dff5e3] text-[#17622b]",
    Cancelled: "bg-[#fde4e1] text-[#9b2c1f]",
    "Order placed": "bg-[#fff4d6] text-[#7a5a00]",
    "Being prepared": "bg-[#e3eefb] text-[#0b4f9c]",
    draft: "bg-surface text-muted",
    sample: "bg-[#e3eefb] text-[#0b4f9c]",
    published: "bg-[#dff5e3] text-[#17622b]",
  };
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${tone[status] ?? "bg-surface"}`}>
      {status}
    </span>
  );
}

export const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
