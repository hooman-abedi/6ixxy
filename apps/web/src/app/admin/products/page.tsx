"use client";

import { useEffect, useState } from "react";
import type { Product } from "@6ixxy/shared";
import { useAuth } from "@/lib/auth";
import { getAllProductsForAdmin, deleteProduct, ApiError } from "@/lib/api";
import { Button, LinkButton } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AdminProductsPage() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function load() {
    if (!token) return;
    setLoading(true);
    getAllProductsForAdmin(token)
      .then(setProducts)
      .catch(() => setError("Couldn't load products."))
      .finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  async function handleDelete(product: Product) {
    if (!token) return;
    if (!confirm(`Delete "${product.name}"? This can't be undone.`)) return;
    try {
      await deleteProduct(token, product.id);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't delete that product.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Products</h1>
        <LinkButton href="/admin/products/new">Add product</LinkButton>
      </div>

      {error && <p className="text-sm text-accent">{error}</p>}

      {loading ? (
        <p className="text-text-dim text-sm">Loading…</p>
      ) : products.length === 0 ? (
        <EmptyState title="No products yet" description="Add your first one above." />
      ) : (
        <div className="flex flex-col gap-2">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-text/10 bg-bg-card p-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="h-12 w-12 shrink-0 rounded-xl bg-bg-raised overflow-hidden">
                  {product.images[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.images[0].url} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold truncate">{product.name}</p>
                  <p className="text-sm text-text-dim">
                    ${Number(product.price).toFixed(2)} · stock {product.stock}
                    {product.category && ` · ${product.category.name}`}
                  </p>
                </div>
                {!product.isActive && <Badge tone="neutral">Hidden</Badge>}
              </div>
              <div className="flex gap-2 shrink-0">
                <LinkButton href={`/admin/products/${product.id}/edit`} variant="ghost">Edit</LinkButton>
                <Button variant="ghost" onClick={() => handleDelete(product)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}