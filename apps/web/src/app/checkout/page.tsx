"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Elements } from "@stripe/react-stripe-js";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { createPaymentIntent, getMyCoupons, ApiError } from "@/lib/api";
import { getStripe } from "@/lib/stripe";
import type { Coupon } from "@6ixxy/shared";
import { Button, LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PaymentForm } from "@/components/checkout/PaymentForm";

export default function CheckoutPage() {
  const { user, token, loading: authLoading } = useAuth();
  const { items, subtotal } = useCart();

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    getMyCoupons(token).then(setCoupons).catch(() => {});
  }, [token]);

  const usableCoupons = coupons.filter(
    (c) => !c.isRedeemed && (!c.expiresAt || new Date(c.expiresAt) > new Date())
  );

  function toggleCoupon(code: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  const discountPercent = usableCoupons
    .filter((c) => selected.has(c.code))
    .reduce((sum, c) => sum + Number(c.percentOff), 0);
  const discountAmount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;
  const total = Math.max(subtotal - discountAmount, 0);

  async function handleContinueToPayment() {
    if (!token) return;
    setError(null);
    setPlacing(true);
    try {
      const result = await createPaymentIntent(token, {
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        couponCodes: [...selected],
      });
      setClientSecret(result.clientSecret);
      setOrderId(result.orderId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't start checkout — try again");
    } finally {
      setPlacing(false);
    }
  }

  if (authLoading) {
    return (
      <main className="min-h-screen bg-bg text-text flex items-center justify-center">
        <p className="text-text-dim">Loading…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-bg text-text">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
          <EmptyState title="Sign in to checkout" />
          <LinkButton href="/login">Sign in</LinkButton>
        </div>
      </main>
    );
  }

  if (items.length === 0 && !clientSecret) {
    return (
      <main className="min-h-screen bg-bg text-text">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
          <EmptyState title="Your cart is empty" description="Add something from the shop before checking out." />
          <LinkButton href="/shop">Browse the shop</LinkButton>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-12">
        <h1 className="font-display text-3xl font-bold mb-8">Checkout</h1>

        <div className="flex flex-col lg:flex-row gap-10">
          <div className="flex-1 flex flex-col gap-4">
            {items.map((item) => (
              <div key={item.productId} className="flex gap-4 rounded-2xl border border-text/10 bg-bg-card p-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-bg-raised">
                  {item.image && <Image src={item.image} alt={item.name} fill className="object-cover" />}
                </div>
                <div className="flex-1">
                  <Link href={`/products/${item.slug}`} className="font-display font-bold hover:text-accent-2 transition-colors">
                    {item.name}
                  </Link>
                  <p className="text-sm text-text-dim">
                    {item.quantity} × ${item.price.toFixed(2)}
                  </p>
                </div>
                <span className="font-display font-bold">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}

            {usableCoupons.length > 0 && (
              <div className="mt-4 rounded-2xl border border-text/10 bg-bg-card p-4">
                <p className="text-xs uppercase tracking-wide text-text-dim mb-3">Your coupons</p>
                <div className="flex flex-col gap-2">
                  {usableCoupons.map((coupon) => (
                    <label key={coupon.id} className="flex items-center gap-3 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selected.has(coupon.code)}
                        onChange={() => toggleCoupon(coupon.code)}
                        disabled={!!clientSecret}
                        className="accent-accent-2"
                      />
                      <span className="text-text">{coupon.code}</span>
                      <span className="text-accent-2 font-semibold">{Number(coupon.percentOff)}% off</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {clientSecret && orderId && (
              <div className="mt-4 rounded-2xl border border-text/10 bg-bg-card p-6">
                <p className="text-xs uppercase tracking-wide text-text-dim mb-4">Payment</p>
                <Elements stripe={getStripe()} options={{ clientSecret, appearance: { theme: "stripe" } }}>
                  <PaymentForm orderId={orderId} />
                </Elements>
              </div>
            )}
          </div>

          <div className="w-full lg:w-80 shrink-0 rounded-2xl border border-text/10 bg-bg-card p-6 h-fit">
            <div className="flex justify-between text-sm text-text-dim mb-1.5">
              <span>Subtotal</span>
              <span className="text-text">${subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-sm text-text-dim mb-1.5">
                <span>Discount</span>
                <span className="text-accent-2">-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-display font-bold text-lg mt-2 pt-2 border-t border-text/10 mb-5">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            {error && <p className="text-sm text-accent mb-3">{error}</p>}

            {!clientSecret && (
              <Button onClick={handleContinueToPayment} disabled={placing} className="w-full">
                {placing ? "Starting checkout…" : "Continue to payment"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}