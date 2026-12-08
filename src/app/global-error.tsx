"use client";

import "./globals.css";
import { ErrorNotice } from "@/components/ErrorNotice";

// Used when even the page layout fails.
export default function GlobalError(props: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <ErrorNotice {...props} />
      </body>
    </html>
  );
}
