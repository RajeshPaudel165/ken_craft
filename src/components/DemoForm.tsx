"use client";

import { useRouter } from "next/navigation";
import type { FormEvent, ReactNode } from "react";

// Placeholder until server actions exist: no data leaves the browser.
export function DemoForm({ next, children, className }: { next: string; children: ReactNode; className?: string }) {
  const router = useRouter();
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    router.push(next);
  }
  return (
    <form onSubmit={onSubmit} className={className}>
      {children}
    </form>
  );
}
