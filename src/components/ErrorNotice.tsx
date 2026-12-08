"use client";

import { useEffect } from "react";

// Shown when something on the server fails, such as the database being unreachable.
export function ErrorNotice({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong.</h1>
      <p className="mt-3 text-sm text-muted">
        This is on our side. Please try again in a moment. If you were placing an order, check your order history first.
      </p>
      <button onClick={() => retry()} className="mt-6 rounded-full bg-black px-6 py-2.5 text-sm font-medium text-white">Try again</button>
      {error.digest && <p className="mt-4 text-[11px] text-muted">Reference {error.digest}</p>}
    </div>
  );
}
