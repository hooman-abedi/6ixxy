"use client";

import { FormEvent, useEffect, useState } from "react";
import type { Brand, Category, IceType, Product } from "@6ixxy/shared";
import { getBrands, getCategories } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export interface ProductFormValues {
  name: string;
  description?: string;
  price: number;
  stock?: number;
  categoryId?: string;
  isActive?: boolean;
  brandId?: string;
  flavor?: string;
  iceType?: IceType;
  nicotineStrengthMg?: number;
  puffCount?: number;
}

const selectClass =
  "w-full rounded-md border border-text/15 bg-bg-card px-3.5 py-2.5 text-sm text-text focus:border-accent-2 focus:outline-none";

export function ProductForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Product;
  submitLabel: string;
  onSubmit: (values: ProductFormValues) => Promise<void>;
}) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [stock, setStock] = useState(initial ? String(initial.stock) : "0");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [brandId, setBrandId] = useState(initial?.brandId ?? "");
  const [flavor, setFlavor] = useState(initial?.flavor ?? "");
  const [iceType, setIceType] = useState(initial?.iceType ?? "");
  const [nicotineStrengthMg, setNicotineStrengthMg] = useState(
    initial?.nicotineStrengthMg != null ? String(initial.nicotineStrengthMg) : ""
  );
  const [puffCount, setPuffCount] = useState(initial?.puffCount != null ? String(initial.puffCount) : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
    getBrands().then(setBrands).catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !price) return;
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        name,
        description: description || undefined,
        price: Number(price),
        stock: stock ? Number(stock) : undefined,
        categoryId: categoryId || undefined,
        isActive,
        brandId: brandId || undefined,
        flavor: flavor || undefined,
        iceType: (iceType || undefined) as IceType | undefined,
        nicotineStrengthMg: nicotineStrengthMg ? Number(nicotineStrengthMg) : undefined,
        puffCount: puffCount ? Number(puffCount) : undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 max-w-2xl">
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label className="text-sm font-semibold">Name</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label className="text-sm font-semibold">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-md border border-text/15 bg-bg-card px-3.5 py-2.5 text-sm text-text placeholder:text-text-faint focus:border-accent-2 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold">Price ($)</label>
          <Input type="number" step="0.01" min="0" value={price} onChange={(e) => setPrice(e.target.value)} required />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold">Stock</label>
          <Input type="number" min="0" value={stock} onChange={(e) => setStock(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold">Category</label>
          <select className={selectClass} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2 pb-2.5">
          <input
            id="isActive"
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-text/20 bg-transparent accent-accent"
          />
          <label htmlFor="isActive" className="text-sm font-semibold">Visible in shop</label>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold">Brand</label>
          <select className={selectClass} value={brandId} onChange={(e) => setBrandId(e.target.value)}>
            <option value="">No brand</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold">Flavor</label>
          <Input value={flavor} onChange={(e) => setFlavor(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold">Ice type</label>
          <select className={selectClass} value={iceType} onChange={(e) => setIceType(e.target.value)}>
            <option value="">—</option>
            <option value="ICE">Ice</option>
            <option value="REGULAR">Regular</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold">Nicotine (mg)</label>
          <Input type="number" min="0" value={nicotineStrengthMg} onChange={(e) => setNicotineStrengthMg(e.target.value)} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold">Puff count</label>
          <Input type="number" min="0" value={puffCount} onChange={(e) => setPuffCount(e.target.value)} />
        </div>
      </div>

      {error && <p className="text-sm text-accent">{error}</p>}

      <div>
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : submitLabel}</Button>
      </div>
    </form>
  );
}