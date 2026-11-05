"use client";

import { useEffect, useState } from "react";
import type { User } from "@6ixxy/shared";
import { useAuth } from "@/lib/auth";
import { getUsers, createUser, deleteUser, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AdminCustomersPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [justInvited, setJustInvited] = useState<string | null>(null);

  function load() {
    if (!token) return;
    setLoading(true);
    getUsers(token)
      .then(setUsers)
      .catch(() => setError("Couldn't load customers."))
      .finally(() => setLoading(false));
  }

  useEffect(load, [token]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !name.trim() || !email.trim()) return;
    setSaving(true);
    setError(null);
    setJustInvited(null);
    try {
      const created = await createUser(token, { name, email, phone: phone || undefined });
      setName("");
      setEmail("");
      setPhone("");
      setJustInvited(created.email);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't invite that customer.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(user: User) {
    if (!token) return;
    if (!confirm(`Delete "${user.name}"'s account? This can't be undone.`)) return;
    try {
      await deleteUser(token, user.id);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't delete that account.");
    }
  }

  const customers = users.filter((u) => u.role === "CUSTOMER");

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Customers</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-text/10 bg-bg-card p-5 flex flex-col gap-3 max-w-md"
      >
        <p className="font-display font-semibold">Invite a customer</p>
        <Input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} />

        {error && <p className="text-sm text-accent">{error}</p>}
        {justInvited && !error && (
          <p className="text-sm text-accent-2">
            Invite sent to {justInvited} with a temporary password.
          </p>
        )}

        <div>
          <Button type="submit" disabled={saving}>
            {saving ? "Sending…" : "Send invite"}
          </Button>
        </div>
      </form>

      {loading ? (
        <p className="text-text-dim text-sm">Loading…</p>
      ) : customers.length === 0 ? (
        <EmptyState title="No customers yet" description="Invite your first customer above." />
      ) : (
        <div className="flex flex-col gap-2">
          {customers.map((user) => (
            <div
              key={user.id}
              className="flex items-center justify-between rounded-2xl border border-text/10 bg-bg-card p-4"
            >
              <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{user.name}</p>
                    <Badge tone={user.isActive ? "accent-2" : "neutral"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <Badge tone={user.emailVerified ? "accent-2" : "neutral"}>
                      {user.emailVerified ? "Verified" : "Unverified"}
                    </Badge>
                </div>
                <p className="text-sm text-text-dim">{user.email}</p>
                {user.phone && <p className="text-xs text-text-faint mt-1">{user.phone}</p>}
                <p className="text-xs text-text-faint mt-1">
                  Joined {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>
              <Button variant="ghost" onClick={() => handleDelete(user)}>
                Delete
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}