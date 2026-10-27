"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Brand, Category } from "@6ixxy/shared";
import { getBrands, getCategories } from "@/lib/api";

export function CategoryGrid() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(false);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function handleSelect(category: Category) {
    if (selectedId === category.id) {
      setSelectedId(null);
      setBrands([]);
      return;
    }
    setSelectedId(category.id);
    setBrandsLoading(true);
    getBrands(category.id)
      .then(setBrands)
      .catch(() => setBrands([]))
      .finally(() => setBrandsLoading(false));
  }

  const selectedCategory = categories.find((c) => c.id === selectedId) ?? null;

  if (!loading && categories.length === 0) return null;

  return (
    <section className="w-full px-6 sm:px-10 py-16 sm:py-[72px] bg-bg">
      <div className="mx-auto max-w-[1240px]">
        <div className="flex justify-between items-end flex-wrap gap-3 mb-7">
          <h2 className="font-display font-bold text-[28px] sm:text-[30px]">Shop by category</h2>
          <Link href="/categories" className="text-sm font-bold text-text-dim hover:text-accent transition-colors">View all categories →</Link>
        </div>

        <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => {
            const active = category.id === selectedId;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleSelect(category)}
                className="group flex flex-col items-center gap-3 text-center"
              >
                <div
                  className={`relative aspect-square w-full overflow-hidden rounded-3xl border bg-bg-raised transition-transform group-hover:-translate-y-1 ${
                    active ? "border-accent" : "border-text/10"
                  }`}
                >
                  {/* placeholder square — swap for real category photography later */}
                  <div className="flex h-full w-full items-center justify-center text-text-faint">
                    <span className="font-display text-sm">{category.name}</span>
                  </div>
                </div>

                <span className="font-display font-semibold text-base sm:text-lg">{category.name}</span>
              </button>
            );
          })}
        </div>

        {selectedCategory && (
          <div className="mt-10 pt-10 border-t border-text/10">
            <div className="flex justify-between items-end flex-wrap gap-3 mb-7">
              <h3 className="font-display font-bold text-xl sm:text-2xl">
                Shop {selectedCategory.name} by brand
              </h3>
              <Link
                href={`/categories/${selectedCategory.slug}`}
                className="text-sm font-bold text-text-dim hover:text-accent transition-colors"
              >
                View all {selectedCategory.name} →
              </Link>
            </div>

            {brandsLoading ? (
              <p className="text-text-dim text-sm">Loading brands…</p>
            ) : brands.length === 0 ? (
              <p className="text-text-dim text-sm">
                No brands yet for {selectedCategory.name}.
              </p>
            ) : (
              <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
                {brands.map((brand) => (
                  <Link
                    key={brand.id}
                    href={`/brands/${brand.slug}`}
                    className="group flex flex-col items-center gap-3 text-center"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-text/10 bg-bg-raised transition-transform group-hover:-translate-y-1">
                      <div className="flex h-full w-full items-center justify-center text-text-faint">
                        <span className="font-display text-sm">{brand.name}</span>
                      </div>
                    </div>
                    <span className="font-display font-semibold text-base sm:text-lg">{brand.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}