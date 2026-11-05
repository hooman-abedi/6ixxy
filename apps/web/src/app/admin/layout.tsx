"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== "OWNER")) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user || user.role !== "OWNER") {
    return (
      <main className="min-h-screen bg-bg flex items-center justify-center text-text-dim text-sm">
        Checking access…
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-10 flex flex-col lg:flex-row gap-10">
        <aside className="lg:w-48 shrink-0">
          <p className="font-display font-bold text-lg mb-4">Admin</p>
            <nav className="flex lg:flex-col gap-2 text-sm font-semibold">
              <Link href="/admin/products" className="rounded-full px-4 py-2 hover:bg-bg-raised transition-colors">
               Products
              </Link>
              <Link href="/admin/categories" className="rounded-full px-4 py-2 hover:bg-bg-raised transition-colors">
               Categories
              </Link>
              <Link href="/admin/brands" className="rounded-full px-4 py-2 hover:bg-bg-raised transition-colors">
               Brands
              </Link>
              <Link href="/admin/orders" className="rounded-full px-4 py-2 hover:bg-bg-raised transition-colors">
                Orders
              </Link>
              <Link href="/admin/customers" className="rounded-full px-4 py-2 hover:bg-bg-raised transition-colors">
                Customers
              </Link>
              <Link href="/admin/settings" className="rounded-full px-4 py-2 hover:bg-bg-raised transition-colors">
                Settings
              </Link>
          </nav>
        </aside>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </main>
  );
}