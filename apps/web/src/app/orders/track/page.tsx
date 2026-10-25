"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { getMyOrders, ApiError } from "@/lib/api";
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

export default function TrackOrderPage() {
  const { token, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!token) {
      setLoading(false);
      return;
    }
    getMyOrders(token)
      .then(setOrders)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load your orders"))
      .finally(() => setLoading(false));
  }, [token, authLoading]);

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
          <EmptyState title="Sign in to view your orders" />
          <LinkButton href="/login">Sign in</LinkButton>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-bg text-text">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
          <EmptyState title="Something went wrong" description={error} />
        </div>
      </main>
    );
  }

  if (orders.length === 0) {
    return (
      <main className="min-h-screen bg-bg text-text">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
          <EmptyState title="No orders yet" description="Your order history will show up here once you check out." />
          <LinkButton href="/shop">Browse the shop</LinkButton>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-12">
        <h1 className="font-display text-3xl font-bold mb-8">Your orders</h1>

        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="flex items-center justify-between rounded-2xl border border-text/10 bg-bg-card p-5 hover:border-accent-2/50 transition-colors"
            >
              <div>
                <p className="font-display font-bold">{order.orderNumber}</p>
                <p className="text-sm text-text-dim">
                  {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item{order.items.length === 1 ? "" : "s"}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Badge tone="accent-2">{STATUS_LABEL[order.status]}</Badge>
                <span className="font-display font-bold">${Number(order.total).toFixed(2)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}