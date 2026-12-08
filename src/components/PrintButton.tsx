"use client";

import { useTransition } from "react";
import { markPrintedAction } from "@/app/admin/(panel)/orders/actions";
import { btnDark } from "./ui";

export function PrintButton({ number }: { number: number }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        window.print();
        start(() => markPrintedAction(number));
      }}
      className={btnDark}
    >
      Print order
    </button>
  );
}
