"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";

const categories = [
  { name: "Disposables", href: "/categories/disposables" },
  { name: "E-Liquid Collection", href: "/categories/e-liquid-collection" },
  { name: "Pod Systems", href: "/categories/pod-systems" },
  { name: "Starter Kits", href: "/categories/starter-kits" },
  { name: "Vape Kit", href: "/categories/vape-kit" },
];

export function Header() {
  const { user } = useAuth();
  const { count } = useCart();
  return (
    <>
      <div className="w-full bg-text">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-2.5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-pink-pastel text-center">
          <span>Discreet packaging on every order · local pickup available · new flavor drop every Friday</span>
        </div>
      </div>
      <div className="w-full bg-bg border-b border-text/10">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-text-dim">
          <div className="flex gap-5">
            <Link href="/orders/track" className="hover:text-accent transition-colors">Track your order</Link>
            <Link href="/help" className="hover:text-accent transition-colors">Help</Link>
          </div>
            {user ? (
              <div className="flex items-center gap-4">
                {user.role === "OWNER" && (
                  <Link href="/admin/categories" className="hover:text-accent transition-colors">Admin</Link>
                )}
                <Link href="/account" className="hover:text-accent transition-colors">Hi, {user.name.split(" ")[0]}</Link>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link href="/login" className="hover:text-accent transition-colors">Sign in</Link>
                <Link href="/register" className="hover:text-accent transition-colors">Create account</Link>
              </div>
          )}
        </div>
      </div>

      <header className="w-full border-b border-text/10 bg-bg">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-4 flex flex-wrap items-center gap-7">
          <Link href="/" className="shrink-0">
            <span className="font-display font-bold text-2xl text-text">
              6ixxy<span className="text-accent">.</span>
            </span>
          </Link>

          <form action="/search" className="flex-1 min-w-[200px] basis-[320px] flex items-center bg-white border border-text/15 rounded-[10px] h-[46px] px-3.5 focus-within:outline focus-within:outline-2 focus-within:outline-accent">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9089A0" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <label htmlFor="site-search" className="sr-only">Search products</label>
            <input id="site-search" name="q" type="search" placeholder="Search flavors, brands, hardware…" className="flex-1 bg-transparent border-none outline-none text-text text-sm px-2.5 placeholder:text-text-faint" />
          </form>

          <div className="flex items-center gap-5 shrink-0">
            <Link href={user ? "/account" : "/login"} aria-label="Account" className="flex flex-col items-center gap-0.5 text-[11px] text-text-dim hover:text-text transition-colors">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>
              {user ? "Account" : "Sign in"}
            </Link>
            <Link href="/cart" aria-label={`Cart, ${count} items`} className="relative flex flex-col items-center gap-0.5 text-[11px] text-text-dim hover:text-accent transition-colors">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 6h15l-1.5 9h-12z" /><path d="M6 6L5 3H2" /><circle cx="9" cy="20" r="1.5" /><circle cx="17" cy="20" r="1.5" /></svg>
              Cart
              <span className="absolute -top-1.5 -right-2.5 bg-accent text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center">{count}</span>
            </Link>
          </div>
        </div>

        <nav aria-label="Categories" className="mx-auto max-w-[1240px] px-6 sm:px-10 pb-3.5 flex flex-wrap gap-7 text-[13px] font-bold text-text-dim">
          <Link href="/shop" className="hover:text-accent transition-colors">Shop All</Link>
          {categories.map((c) => (
            <Link key={c.name} href={c.href} className="hover:text-accent transition-colors">{c.name}</Link>
          ))}
          <Link href="/deals" className="text-accent">Deals</Link>
        </nav>
      </header>
    </>
  );
}