"use client";

import { useOptimistic, useTransition } from "react";
import { setSavedAction } from "@/app/(shop)/actions";
import { btnGhost } from "./ui";

export function SaveButton({ style, saved }: { style: string; saved: boolean }) {
  const [shown, setShown] = useOptimistic(saved);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      aria-pressed={shown}
      disabled={pending}
      onClick={() =>
        start(async () => {
          setShown(!shown);
          await setSavedAction(style, !shown);
        })
      }
      className={btnGhost}
    >
      <span aria-hidden="true" className={`mr-2 ${shown ? "text-[#c4401d]" : ""}`}>{shown ? "♥" : "♡"}</span>
      {shown ? "Saved" : "Save for later"}
    </button>
  );
}
