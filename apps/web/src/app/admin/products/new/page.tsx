"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { createProduct } from "@/lib/api";
import { ProductForm, ProductFormValues } from "@/components/admin/ProductForm";

export default function NewProductPage() {
  const { token } = useAuth();
  const router = useRouter();

  async function handleSubmit(values: ProductFormValues) {
    if (!token) return;
    await createProduct(token, values);
    router.push("/admin/products");
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-bold">Add a product</h1>
      <ProductForm submitLabel="Create product" onSubmit={handleSubmit} />
    </div>
  );
}