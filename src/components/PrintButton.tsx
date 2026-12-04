"use client";

import { btnDark } from "./ui";

export function PrintButton() {
  // Real version: record printed_by / printed_at and add an audit log entry first.
  return (
    <button onClick={() => window.print()} className={btnDark}>
      Print order
    </button>
  );
}
