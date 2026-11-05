"use client";

import { useEffect, useState } from "react";
import type { Brand, Category } from "@6ixxy/shared";
import { useAuth } from "@/lib/auth";
import { getBrands, createBrand, updateBrand, deleteBrand, getCategories, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AdminBrandsPage() {
  const { token } = useAuth();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    Promise.all([getBrands(), getCategories()])
      .then(([b, c]) => {
        setBrands(b);
        setCategories(c);
      })
      .catch(() => setError("Couldn't load brands."))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function startEdit(brand: Brand) {
    setEditingId(brand.id);
    setName(brand.name);
    setDescription(brand.description ?? "");
    setCategoryIds(brand.categories.map((c) => c.id));
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
    setDescription("");
    setCategoryIds([]);
  }

  function toggleCategory(id: string) {
    setCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await updateBrand(token, editingId, { name, description: description || undefined, categoryIds });
      } else {
        await createBrand(token, { name, description: description || undefined, categoryIds });
      }
      cancelEdit();
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(brand: Brand) {
    if (!token) return;
    if (!confirm(`Delete "${brand.name}"? This can't be undone.`)) return;
    try {
      await deleteBrand(token, brand.id);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't delete that brand.");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Brands</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-text/10 bg-bg-card p-5 flex flex-col gap-3 max-w-md"
      >
        <p className="font-display font-semibold">{editingId ? "Edit brand" : "Add a brand"}</p>
        <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {categories.length > 0 && (
          <div>
            <p className="text-sm font-semibold mb-2">Categories this brand sells in</p>
            <div className="flex flex-col gap-2">
              {categories.map((category) => (
                <label key={category.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={categoryIds.includes(category.id)}
                    onChange={() => toggleCategory(category.id)}
                    className="h-4 w-4 rounded border-text/20 bg-transparent accent-accent"
                  />
                  <span className="text-sm text-text-dim">{category.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {error && <p className="text-sm text-accent">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>
            {editingId ? "Save changes" : "Add brand"}
          </Button>
          {editingId && (
            <Button type="button" variant="ghost" onClick={cancelEdit}>
              Cancel
            </Button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="text-text-dim text-sm">Loading…</p>
      ) : brands.length === 0 ? (
        <EmptyState title="No brands yet" description="Add your first one above." />
      ) : (
        <div className="flex flex-col gap-2">
          {brands.map((brand) => (
                        <div
              key={brand.id}
              className="flex items-center justify-between rounded-2xl border border-text/10 bg-bg-card p-4"
            >
              <div className="flex items-center gap-3">
                {brand.logoUrl && (
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="h-10 w-10 object-contain rounded-md bg-white border border-text/10 p-1"
                  />
                )}
                <div>
                  <p className="font-semibold">{brand.name}</p>
                {brand.description && (
                  <p className="text-sm text-text-dim">{brand.description}</p>
                )}
                {brand.categories.length > 0 && (
                  <p className="text-xs text-text-faint mt-1">
                    {brand.categories.map((c) => c.name).join(", ")}
                  </p>
                )}
                <p className="text-xs text-text-faint mt-1">/{brand.slug}</p>
              </div>
              <div className="flex gap-2">
                </div>
                <Button variant="ghost" onClick={() => startEdit(brand)}>
                  Edit
                </Button>
                <Button variant="ghost" onClick={() => handleDelete(brand)}>
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}