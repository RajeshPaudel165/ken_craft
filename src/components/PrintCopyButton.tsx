"use client";

import { btnGhost } from "./ui";

export function PrintCopyButton() {
  return (
    <button type="button" onClick={() => window.print()} className={btnGhost}>
      Print or save as PDF
    </button>
  );
}
