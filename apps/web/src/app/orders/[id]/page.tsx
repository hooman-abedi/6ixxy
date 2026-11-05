"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { getOrder, ApiError } from "@/lib/api";
import type { Order } from "@6ixxy/shared";
import { LinkButton } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

const STATUS_LABEL: Record<Order["status"], string> = {
  PENDING: "Pending",
  READY_FOR_PICKUP: "Ready for pickup",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const PAYMENT_STATUS: Record<Order["paymentStatus"], { label: string; tone: "neutral" | "accent" | "accent-2" }> = {
  PENDING: { label: "Payment pending", tone: "neutral" },
  PAID: { label: "Paid", tone: "accent-2" },
  FAILED: { label: "Payment failed", tone: "accent" },
  REFUNDED: { label: "Refunded", tone: "neutral" },
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!token) {
      setLoading(false);
      return;
    }
    getOrder(token, id)
      .then(setOrder)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load this order"))
      .finally(() => setLoading(false));
  }, [token, authLoading, id]);

  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-bg text-text flex items-center justify-center">
        <p className="text-text-dim">Loading…</p>
      </main>
    );
  }

  if (!token) {
    return (
      <main className="min-h-screen bg-bg text-text">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
          <EmptyState title="Sign in to view this order" />
          <LinkButton href="/login">Sign in</LinkButton>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-screen bg-bg text-text">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
          <EmptyState title="Order not found" description={error ?? undefined} />
          <LinkButton href="/orders/track">Back to orders</LinkButton>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[800px] px-6 sm:px-10 py-12">
        <p className="text-xs uppercase tracking-[0.2em] text-accent-2 mb-2">Order {order.orderNumber}</p>
          <div className="flex items-center gap-3 mb-8 flex-wrap">
            <h1 className="font-display text-3xl font-bold">Thanks for your order</h1>
            <Badge tone="accent-2">{STATUS_LABEL[order.status]}</Badge>
            <Badge tone={PAYMENT_STATUS[order.paymentStatus].tone}>{PAYMENT_STATUS[order.paymentStatus].label}</Badge>
          </div>

        <div className="flex flex-col gap-3 mb-8">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-2xl border border-text/10 bg-bg-card p-4">
              <div>
                <Link href={`/products/${item.product.slug}`} className="font-display font-bold hover:text-accent-2 transition-colors">
                  {item.product.name}
                </Link>
                <p className="text-sm text-text-dim">
                  {item.quantity} × ${Number(item.unitPrice).toFixed(2)}
                </p>
              </div>
              <span className="font-display font-bold">${Number(item.lineTotal).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-text/10 bg-bg-card p-6 max-w-sm ml-auto">
          <div className="flex justify-between text-sm text-text-dim mb-1.5">
            <span>Subtotal</span>
            <span className="text-text">${Number(order.subtotal).toFixed(2)}</span>
          </div>
          {Number(order.discountAmount) > 0 && (
            <div className="flex justify-between text-sm text-text-dim mb-1.5">
              <span>Discount</span>
              <span className="text-accent-2">-${Number(order.discountAmount).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between font-display font-bold text-lg mt-2 pt-2 border-t border-text/10">
            <span>Total</span>
            <span>${Number(order.total).toFixed(2)}</span>
          </div>
        </div>

        <LinkButton href="/shop" variant="ghost" className="mt-8">Keep shopping</LinkButton>
      </div>
    </main>
  );
}