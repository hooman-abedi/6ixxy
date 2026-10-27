"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import type { Product } from "@6ixxy/shared";
import { useAuth } from "@/lib/auth";
import {
  getProduct,
  updateProduct,
  uploadProductImage,
  deleteProductImage,
  ApiError,
} from "@/lib/api";
import { ProductForm, ProductFormValues } from "@/components/admin/ProductForm";
import { Button } from "@/components/ui/Button";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function load() {
    setLoading(true);
    getProduct(id)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }

  useEffect(load, [id]);

  async function handleSubmit(values: ProductFormValues) {
    if (!token) return;
    const updated = await updateProduct(token, id, values);
    setProduct(updated);
  }

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploading(true);
    setImageError(null);
    try {
      await uploadProductImage(token, id, file);
      load();
    } catch (err) {
      setImageError(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDeleteImage(imageId: string) {
    if (!token) return;
    if (!confirm("Remove this photo?")) return;
    try {
      await deleteProductImage(token, id, imageId);
      load();
    } catch (err) {
      setImageError(err instanceof ApiError ? err.message : "Couldn't remove that photo.");
    }
  }

  if (loading) return <p className="text-text-dim text-sm">Loading…</p>;
  if (!product) return <p className="text-sm text-accent">Product not found.</p>;

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="font-display text-2xl font-bold mb-6">Edit product</h1>
        <ProductForm initial={product} submitLabel="Save changes" onSubmit={handleSubmit} />
      </div>

      <div className="max-w-2xl">
        <p className="font-display font-semibold mb-3">Photos</p>

        {imageError && <p className="text-sm text-accent mb-3">{imageError}</p>}

        <div className="flex flex-wrap gap-3 mb-4">
          {product.images.map((image) => (
            <div key={image.id} className="relative h-24 w-24 rounded-xl overflow-hidden bg-bg-raised group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => handleDeleteImage(image.id)}
                className="absolute inset-0 flex items-center justify-center bg-text/60 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
              >
                Remove
              </button>
            </div>
          ))}
          {product.images.length === 0 && (
            <p className="text-sm text-text-dim">No photos yet.</p>
          )}
        </div>

                <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelected}
          disabled={uploading}
          className="hidden"
        />
        <Button
          type="button"
          variant="ghost"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? "Uploading…" : "Upload a photo"}
        </Button>
      </div>
    </div>
  );
}