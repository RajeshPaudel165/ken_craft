"use client";

import { useState, useTransition, type FormEvent } from "react";
import { importAction, photoImportAction, type ImportState } from "@/app/admin/(panel)/catalog/actions";
import { btnDark, btnPrimary, inputCls } from "./ui";

function Problems({ state }: { state: ImportState }) {
  return (
    <>
      {state.error && <p role="alert" className="rounded-2xl bg-[#fde4e1] p-4 text-sm text-[#9b2c1f]">{state.error}</p>}
      {state.done && <p role="status" className="rounded-2xl bg-[#dff5e3] p-4 text-sm text-[#17622b]">{state.done}</p>}
      {!!state.errors?.length && (
        <ul className="max-h-48 space-y-1 overflow-y-auto rounded-2xl bg-[#fff4d6] p-4 text-xs text-[#7a5a00]">
          {state.errors.map((e) => <li key={e}>{e}</li>)}
        </ul>
      )}
    </>
  );
}

export function ImportForm() {
  const [state, setState] = useState<ImportState>({});
  const [pending, start] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
    start(async () => {
      try {
        setState(await importAction(data));
      } catch {
        setState({ error: "Something went wrong. Check the catalog before importing again." });
      }
    });
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-3xl bg-white p-7">
      <h2 className="text-sm font-semibold">1. Products</h2>
      <input type="file" onChange={() => setState({})} name="file" required accept=".xlsx,.csv" aria-label="Excel or CSV file" className={inputCls} />
      <button name="mode" value="preview" disabled={pending} className={btnDark}>{pending ? "Working…" : "Preview"}</button>
      <Problems state={state} />
      {!!state.rows?.length && (
        <>
          <div className="max-h-72 overflow-auto rounded-2xl border border-hairline">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface text-muted"><tr><th className="p-3">Style</th><th className="p-3">Name</th><th className="p-3">Category</th><th className="p-3">SKUs</th><th className="p-3">What happens</th></tr></thead>
              <tbody>
                {state.rows.map((r) => (
                  <tr key={r.style} className="border-t border-hairline">
                    <td className="p-3 font-medium">{r.style}</td><td className="p-3">{r.name}</td><td className="p-3">{r.department}</td><td className="p-3">{r.skus}</td>
                    <td className="p-3">{r.exists ? "Replaces the saved product" : "New"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="publish" defaultChecked className="size-4 accent-[#0066cc]" /> Publish and replace New Arrivals with all styles in this file
          </label>
          <button name="mode" value="save" disabled={pending || !!state.errors?.length} className={btnPrimary}>
            Import {state.rows.length} products
          </button>
        </>
      )}
    </form>
  );
}

export function PhotoImportForm() {
  const [state, setState] = useState<ImportState>({});
  const [pending, start] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const size = data.getAll("photos").reduce((n, f) => n + (f instanceof File ? f.size : 0), 0);
    if (size > 9 * 1024 * 1024) return setState({ error: "Choose fewer photos: under 9 MB at a time." });
    start(async () => {
      try {
        setState(await photoImportAction(data));
      } catch {
        setState({ error: "Something went wrong. Check the products before uploading again." });
      }
    });
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4 rounded-3xl bg-white p-7">
      <h2 className="text-sm font-semibold">2. Photos</h2>
      <p className="text-xs text-muted">Name each file after its style number or SKU, e.g. KC1234.jpg, KC1234_2.jpg. Import the products first.</p>
      <input type="file" name="photos" multiple required accept="image/jpeg,image/png,image/webp" aria-label="Product photos" className={inputCls} />
      <button disabled={pending} className={btnDark}>{pending ? "Uploading…" : "Upload photos"}</button>
      <Problems state={state} />
    </form>
  );
}
