"use client";

import { useEffect, useState } from "react";
import type { Order, OrderStatus } from "@6ixxy/shared";
import { useAuth } from "@/lib/auth";
import { getAllOrders, updateOrderStatus, ApiError } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: "Pending",
  READY_FOR_PICKUP: "Ready for pickup",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const STATUS_TONE: Record<OrderStatus, "neutral" | "accent" | "accent-2"> = {
  PENDING: "neutral",
  READY_FOR_PICKUP: "accent-2",
  COMPLETED: "accent",
  CANCELLED: "neutral",
};

const STATUS_OPTIONS: OrderStatus[] = ["PENDING", "READY_FOR_PICKUP", "COMPLETED", "CANCELLED"];

const selectClass =
  "rounded-md border border-text/15 bg-bg-card px-3 py-1.5 text-xs font-semibold text-text focus:border-accent-2 focus:outline-none";

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  function load() {
    if (!token) return;
    setLoading(true);
    getAllOrders(token)
      .then(setOrders)
      .catch(() => setError("Couldn't load orders."))
      .finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  async function handleStatusChange(order: Order, status: OrderStatus) {
    if (!token) return;
    setUpdatingId(order.id);
    setError(null);
    try {
      const updated = await updateOrderStatus(token, order.id, status);
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: updated.status } : o)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't update that order.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Orders</h1>
      </div>

      {error && <p className="text-sm text-accent">{error}</p>}

      {loading ? (
        <p className="text-text-dim text-sm">Loading…</p>
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" description="Orders will show up here once customers start checking out." />
      ) : (
        <div className="flex flex-col gap-2">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-text/10 bg-bg-card p-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-display font-bold">{order.orderNumber}</p>
                  <Badge tone={STATUS_TONE[order.status]}>{STATUS_LABEL[order.status]}</Badge>
                </div>
                <p className="text-sm text-text-dim">
                  {order.user ? `${order.user.name} · ${order.user.email}` : "Unknown customer"}
                </p>
                <p className="text-xs text-text-faint mt-1">
                  {new Date(order.createdAt).toLocaleString()} · {order.items.length} item{order.items.length === 1 ? "" : "s"}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-display font-bold">${Number(order.total).toFixed(2)}</span>
                <select
                  className={selectClass}
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={(e) => handleStatusChange(order, e.target.value as OrderStatus)}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>{STATUS_LABEL[status]}</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}