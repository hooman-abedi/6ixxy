"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart } from "@/lib/cart";
import { getStripe } from "@/lib/stripe";
import { LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

function ReturnPageInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { clear } = useCart();
  const [failed, setFailed] = useState(false);

  const orderId = params.get("orderId");
  const clientSecret = params.get("payment_intent_client_secret");

  useEffect(() => {
    if (!clientSecret || !orderId) {
      setFailed(true);
      return;
    }
    getStripe().then(async (stripe) => {
      if (!stripe) return;
      const { paymentIntent } = await stripe.retrievePaymentIntent(clientSecret);
      if (paymentIntent?.status === "succeeded" || paymentIntent?.status === "processing") {
        clear();
        router.replace(`/orders/${orderId}`);
      } else {
        setFailed(true);
      }
    });
  }, [clientSecret, orderId, clear, router]);

  if (failed) {
    return (
      <main className="min-h-screen bg-bg text-text">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
          <EmptyState title="Payment didn't go through" description="Nothing was charged — you can try again from your cart." />
          <LinkButton href="/checkout">Back to checkout</LinkButton>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg text-text flex items-center justify-center">
      <p className="text-text-dim">Confirming your payment…</p>
    </main>
  );
}

export default function CheckoutReturnPage() {
  return (
    <Suspense fallback={null}>
      <ReturnPageInner />
    </Suspense>
  );
}