"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { saveProductAction, type ProductState } from "@/app/admin/(panel)/catalog/actions";
import type { Product } from "@/lib/mock";
import { collections, departments, findDepartment } from "@/lib/taxonomy";
import { btnGhost, btnPrimary, Field, inputCls } from "./ui";

export function ProductForm({ product }: { product?: Product }) {
  const [rows, setRows] = useState(() => (product?.variants.length ? product.variants : [undefined]).map((v, i) => ({ id: i, v })));
  const [state, setState] = useState<ProductState>({});
  const [pending, start] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form, (event.nativeEvent as SubmitEvent).submitter);
    const size = data.getAll("photos").reduce((n, f) => n + (f instanceof File ? f.size : 0), 0);
    if (size > 9 * 1024 * 1024) return setState({ error: "Add photos in smaller batches (under 9 MB at a time)." });
    start(async () => {
      try {
        const result = await saveProductAction(data);
        setState(result);
        if (result.saved) (form.elements.namedItem("photos") as HTMLInputElement).value = "";
      } catch {
        setState({ error: "Something went wrong and the product was not saved." });
      }
    });
  }

  const cell = (name: string, label: string, value?: string | number, required = false) => (
    <input name={name} aria-label={label} placeholder={label} defaultValue={value ?? ""} required={required} className={`${inputCls} !px-3`} />
  );

  return (
    <form onSubmit={submit} className="mt-6 space-y-6">
      <input type="hidden" name="editing" value={product?.style ?? ""} />
      <fieldset className="space-y-4 rounded-3xl bg-white p-7">
        <legend className="sr-only">Product</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Style number" name="style" required>
            <input name="style" required defaultValue={product?.style} readOnly={!!product} maxLength={40} className={`${inputCls} ${product ? "bg-surface" : ""}`} />
          </Field>
          <Field label="Name" name="name" required>
            <input name="name" required defaultValue={product?.name} maxLength={160} className={inputCls} />
          </Field>
        </div>
        <Field label="Description" name="description">
          <textarea name="description" rows={3} defaultValue={product?.description} maxLength={2000} className={inputCls} />
        </Field>
        <Field label="Department" name="department" required>
          <select name="department" required defaultValue={product?.department ?? ""} className={inputCls}>
            <option value="" disabled>Select…</option>
            {departments.map((d) => (
              <option key={d.slug} value={d.slug}>{"parent" in d ? `${findDepartment(d.parent)?.name}: ${d.name}` : d.name}</option>
            ))}
          </select>
        </Field>
        <fieldset>
          <legend className="text-xs font-medium">Collections</legend>
          <div className="mt-2 flex gap-5">
            {collections.map((c) => (
              <label key={c.slug} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="collections" value={c.slug} defaultChecked={product?.collections.includes(c.slug)} className="size-4 accent-[#0066cc]" />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isNew" defaultChecked={product?.isNew} className="size-4 accent-[#0066cc]" /> Mark as new arrival
        </label>
      </fieldset>

      <fieldset className="space-y-3 rounded-3xl bg-white p-7">
        <legend className="px-0 text-sm font-semibold">SKUs and wholesale prices</legend>
        {rows.map(({ id, v }) => (
          <div key={id} className="grid grid-cols-2 gap-3 sm:grid-cols-[1.3fr_0.8fr_0.9fr_0.9fr_0.8fr_1.2fr_auto]">
            {cell("sku", "SKU", v?.sku, true)}
            {cell("size", "Size", v?.size)}
            {cell("stone", "Stone", v?.stone)}
            {cell("finish", "Finish", v?.finish)}
            {cell("price", "Price", v?.price, true)}
            <select name="stock" aria-label="Stock" defaultValue={v?.stock ?? "in"} className={`${inputCls} !px-2`}>
              <option value="in">In stock</option>
              <option value="made">Made to order</option>
              <option value="out">Out of stock</option>
            </select>
            <button type="button" disabled={rows.length === 1} onClick={() => setRows((r) => r.filter((x) => x.id !== id))} className="px-2 text-xs text-accent disabled:opacity-30">
              Remove
            </button>
          </div>
        ))}
        <button type="button" onClick={() => setRows((r) => [...r, { id: Math.max(...r.map((x) => x.id)) + 1, v: undefined }])} className="text-xs font-medium text-accent">
          + Add another SKU
        </button>
      </fieldset>

      <fieldset className="space-y-3 rounded-3xl bg-white p-7">
        <legend className="px-0 text-sm font-semibold">Add photos</legend>
        <input type="file" name="photos" multiple accept="image/jpeg,image/png,image/webp" className={inputCls} aria-label="Product photos" />
        <p className="text-[11px] text-muted">JPG, PNG or WebP, up to 5 MB each and 8 per product.</p>
      </fieldset>

      {state.error && <p role="alert" className="rounded-2xl bg-[#fde4e1] p-4 text-sm text-[#9b2c1f]">{state.error}</p>}
      {state.saved && (
        <p role="status" className="rounded-2xl bg-[#dff5e3] p-4 text-sm text-[#17622b]">
          Saved. <Link href={`/admin/catalog/${state.saved}`} className="underline">Open {state.saved}</Link>
          {state.note && <span className="mt-1 block text-[#7a5a00]">{state.note}</span>}
        </p>
      )}
      <div className="flex gap-3">
        <button name="publish" value="0" disabled={pending} className={btnGhost}>Save as draft</button>
        <button name="publish" value="1" disabled={pending} className={btnPrimary}>{pending ? "Saving…" : "Save and publish"}</button>
      </div>
    </form>
  );
}
