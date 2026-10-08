"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/lib/cart";
import { LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-bg text-text">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
          <EmptyState title="Your cart is empty" description="Add something from the shop to get started." />
          <LinkButton href="/shop">Browse the shop</LinkButton>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-12">
        <h1 className="font-display text-3xl font-bold mb-8">Your cart</h1>

        <div className="flex flex-col lg:flex-row gap-10">
          <div className="flex-1 flex flex-col gap-4">
            {items.map((item) => (
              <div key={item.productId} className="flex gap-4 rounded-2xl border border-white/10 bg-bg-card p-4">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-black/20">
                  {item.image && <Image src={item.image} alt={item.name} fill className="object-cover" />}
                </div>
                <div className="flex-1 flex flex-col gap-1">
                  <Link href={`/products/${item.slug}`} className="font-display font-bold hover:text-accent-2 transition-colors">
                    {item.name}
                  </Link>
                  <span className="text-sm text-text-dim">${item.price.toFixed(2)} each</span>
                  <div className="mt-auto flex items-center gap-3">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.productId, Number(e.target.value))}
                      className="w-16 rounded-md border border-white/15 bg-bg px-2 py-1 text-sm text-text"
                    />
                    <button onClick={() => removeItem(item.productId)} className="text-xs uppercase tracking-wide text-text-dim hover:text-accent transition-colors">
                      Remove
                    </button>
                  </div>
                </div>
                <div className="font-display font-bold">${(item.price * item.quantity).toFixed(2)}</div>
              </div>
            ))}
          </div>

          <div className="w-full lg:w-80 shrink-0 rounded-2xl border border-white/10 bg-bg-card p-6 h-fit">
            <div className="flex justify-between text-sm text-text-dim mb-2">
              <span>Subtotal</span>
              <span className="text-text font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <p className="text-xs text-text-faint mb-5">Coupons and pickup details are applied at checkout.</p>
            <LinkButton href="/checkout" className="w-full">Checkout</LinkButton>
          </div>
        </div>
      </div>
    </main>
  );
}