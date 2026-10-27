"use client";

import { useEffect, useState } from "react";
import type { Category } from "@6ixxy/shared";
import { useAuth } from "@/lib/auth";
import { getCategories, createCategory, updateCategory, deleteCategory, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AdminCategoriesPage() {
  const { token } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    getCategories()
      .then(setCategories)
      .catch(() => setError("Couldn't load categories."))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function startEdit(category: Category) {
    setEditingId(category.id);
    setName(category.name);
    setDescription(category.description ?? "");
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
    setDescription("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await updateCategory(token, editingId, { name, description: description || undefined });
      } else {
        await createCategory(token, { name, description: description || undefined });
      }
      cancelEdit();
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category: Category) {
    if (!token) return;
    if (!confirm(`Delete "${category.name}"? This can't be undone.`)) return;
    try {
      await deleteCategory(token, category.id);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't delete that category.");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Categories</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-text/10 bg-bg-card p-5 flex flex-col gap-3 max-w-md"
      >
        <p className="font-display font-semibold">{editingId ? "Edit category" : "Add a category"}</p>
        <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {error && <p className="text-sm text-accent">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>
            {editingId ? "Save changes" : "Add category"}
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
      ) : categories.length === 0 ? (
        <EmptyState title="No categories yet" description="Add your first one above." />
      ) : (
        <div className="flex flex-col gap-2">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between rounded-2xl border border-text/10 bg-bg-card p-4"
            >
              <div>
                <p className="font-semibold">{category.name}</p>
                {category.description && (
                  <p className="text-sm text-text-dim">{category.description}</p>
                )}
                <p className="text-xs text-text-faint mt-1">/{category.slug}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => startEdit(category)}>
                  Edit
                </Button>
                <Button variant="ghost" onClick={() => handleDelete(category)}>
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