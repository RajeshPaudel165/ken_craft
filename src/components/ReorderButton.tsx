"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { reorderAction } from "@/app/(shop)/actions";
import { cartChanged } from "@/lib/cart-events";
import { btnDark } from "./ui";

export function ReorderButton({ number }: { number: number }) {
  const [note, setNote] = useState<{ added: number; missing: number }>();
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        disabled={pending}
        onClick={() =>
          start(async () => {
            setNote(await reorderAction(number));
            cartChanged();
          })
        }
        className={btnDark}
      >
        {pending ? "Adding…" : "Order again"}
      </button>
      {note && (
        <p role="status" className="text-xs text-muted">
          {note.added ? `${note.added} ${note.added === 1 ? "item" : "items"} added at today's prices.` : "These items are no longer available."}
          {note.added > 0 && note.missing > 0 && ` ${note.missing} no longer available.`}{" "}
          {note.added > 0 && <Link href="/cart" className="text-accent">View cart ›</Link>}
        </p>
      )}
    </div>
  );
}
