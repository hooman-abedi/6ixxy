"use client";

import { useAuth } from "@/lib/auth";
import { Button, LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AccountPage() {
  const { user, loading, logout } = useAuth();

  if (loading) {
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
          <EmptyState title="Sign in to view your account" />
          <LinkButton href="/login">Sign in</LinkButton>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-12">
        <h1 className="font-display text-3xl font-bold mb-2">Hi, {user.name}</h1>
        <p className="text-text-dim mb-8">{user.email}</p>

        <div className="flex flex-col gap-3 max-w-sm">
          <LinkButton href="/orders/track" variant="ghost">Order history</LinkButton>
          <Button variant="ghost" onClick={logout}>Sign out</Button>
        </div>
      </div>
    </main>
  );
}