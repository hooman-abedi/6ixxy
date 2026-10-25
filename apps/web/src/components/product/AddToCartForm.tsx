"use client";

import { useState } from "react";
import type { Product } from "@6ixxy/shared";
import { useCart } from "@/lib/cart";
import { Button, LinkButton } from "@/components/ui/Button";

export default function AddToCartForm({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock <= 0;

  function handleAdd() {
    addItem(
      {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: Number(product.price),
        image: product.images?.[0]?.url ?? null,
      },
      quantity
    );
    setAdded(true);
  }

  return (
    <div className="flex flex-col gap-3 mt-2">
      <div className="flex items-center gap-3">
        <input
          type="number"
          min={1}
          value={quantity}
          onChange={(e) => {
            setQuantity(Math.max(1, Number(e.target.value)));
            setAdded(false);
          }}
          disabled={outOfStock}
          className="w-16 rounded-md border border-text/15 bg-bg-card px-2 py-2.5 text-sm text-text disabled:opacity-50"
        />
        <Button onClick={handleAdd} disabled={outOfStock} className="flex-1">
          {outOfStock ? "Sold out" : "Add to cart"}
        </Button>
      </div>

      {added && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-accent-2/30 bg-accent-2/10 px-4 py-3">
          <span className="text-sm text-text">Added to cart ✓</span>
          <div className="flex gap-2">
            <LinkButton href="/cart" variant="ghost" className="px-4 py-2 text-xs">
              View cart
            </LinkButton>
            <LinkButton href="/checkout" variant="primary" className="px-4 py-2 text-xs">
              Checkout
            </LinkButton>
          </div>
        </div>
      )}
    </div>
  );
}