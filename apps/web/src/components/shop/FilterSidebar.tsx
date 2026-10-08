"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FilterOptions } from "@/lib/api";
import { getFlavorColor } from "@/lib/flavorColors";

function getArrayParam(sp: URLSearchParams, key: string): string[] {
  const raw = sp.get(key);
  return raw ? raw.split(",").filter(Boolean) : [];
}

export default function FilterSidebar({ filterOptions }: { filterOptions: FilterOptions }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeBrands = getArrayParam(searchParams, "brand");
  const activeFlavors = getArrayParam(searchParams, "flavor");
  const activeIceTypes = getArrayParam(searchParams, "iceType");
  const inStock = searchParams.get("inStock") === "true";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";

  function updateParams(mutate: (sp: URLSearchParams) => void) {
    const sp = new URLSearchParams(searchParams.toString());
    mutate(sp);
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function toggleArrayValue(key: string, value: string) {
    updateParams((sp) => {
      const current = getArrayParam(sp, key);
      const next = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      if (next.length) sp.set(key, next.join(","));
      else sp.delete(key);
    });
  }

  function toggleInStock() {
    updateParams((sp) => {
      if (sp.get("inStock") === "true") sp.delete("inStock");
      else sp.set("inStock", "true");
    });
  }

  function applyPriceRange(min: string, max: string) {
    updateParams((sp) => {
      if (min) sp.set("minPrice", min);
      else sp.delete("minPrice");
      if (max) sp.set("maxPrice", max);
      else sp.delete("maxPrice");
    });
  }

  function clearAll() {
    router.push(pathname, { scroll: false });
  }

  const hasActiveFilters =
    activeBrands.length > 0 ||
    activeFlavors.length > 0 ||
    activeIceTypes.length > 0 ||
    inStock ||
    !!minPrice ||
    !!maxPrice;

  const sidebarContent = (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold uppercase tracking-wide text-text">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={clearAll}
            className="text-xs uppercase tracking-wide text-accent-2 hover:text-accent transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      {filterOptions.iceTypes.length > 0 && (
        <div>
          <h3 className="mb-3 text-xs uppercase tracking-[0.15em] text-text-dim">Type</h3>
          <div className="flex gap-2">
            {filterOptions.iceTypes.map((type) => {
              const active = activeIceTypes.includes(type);
              return (
                <button
                  key={type}
                  onClick={() => toggleArrayValue("iceType", type)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide border transition-colors ${
                    active
                      ? "bg-accent-2 border-accent-2 text-bg"
                      : "border-white/15 text-text-dim hover:border-accent-2/60 hover:text-text"
                  }`}
                >
                  {type === "ICE" ? "❄ Ice" : "Regular"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {filterOptions.brands.length > 0 && (
        <div>
          <h3 className="mb-3 text-xs uppercase tracking-[0.15em] text-text-dim">Brand</h3>
          <div className="flex flex-col gap-2.5">
            {filterOptions.brands.map((brand) => (
              <label key={brand} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={activeBrands.includes(brand)}
                  onChange={() => toggleArrayValue("brand", brand)}
                  className="h-4 w-4 rounded border-white/20 bg-transparent accent-accent"
                />
                <span className="text-sm text-text-dim group-hover:text-text transition-colors">
                  {brand}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {filterOptions.flavors.length > 0 && (
        <div>
          <h3 className="mb-3 text-xs uppercase tracking-[0.15em] text-text-dim">Flavor</h3>
          <div className="flex flex-wrap gap-2">
            {filterOptions.flavors.map((flavor) => {
              const active = activeFlavors.includes(flavor);
              return (
                <button
                  key={flavor}
                  onClick={() => toggleArrayValue("flavor", flavor)}
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                    active
                      ? "border-accent bg-accent/10 text-text"
                      : "border-white/15 text-text-dim hover:border-white/30 hover:text-text"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: getFlavorColor(flavor) }}
                  />
                  {flavor}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {filterOptions.priceRange.max > 0 && (
        <div>
          <h3 className="mb-3 text-xs uppercase tracking-[0.15em] text-text-dim">Price</h3>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={filterOptions.priceRange.min}
              max={filterOptions.priceRange.max}
              placeholder={`$${filterOptions.priceRange.min}`}
              defaultValue={minPrice}
              onBlur={(e) => applyPriceRange(e.target.value, maxPrice)}
              className="w-full rounded-md border border-white/15 bg-bg-card px-3 py-2 text-sm text-text placeholder:text-text-faint focus:border-accent-2 focus:outline-none"
            />
            <span className="text-text-dim">—</span>
            <input
              type="number"
              min={filterOptions.priceRange.min}
              max={filterOptions.priceRange.max}
              placeholder={`$${filterOptions.priceRange.max}`}
              defaultValue={maxPrice}
              onBlur={(e) => applyPriceRange(minPrice, e.target.value)}
              className="w-full rounded-md border border-white/15 bg-bg-card px-3 py-2 text-sm text-text placeholder:text-text-faint focus:border-accent-2 focus:outline-none"
            />
          </div>
        </div>
      )}

      <div>
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={toggleInStock}
            className="h-4 w-4 rounded border-white/20 bg-transparent accent-accent"
          />
          <span className="text-sm text-text-dim">In stock only</span>
        </label>
      </div>
    </div>
  );

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold uppercase tracking-wide text-text"
      >
        Filters {hasActiveFilters && <span className="h-2 w-2 rounded-full bg-accent" />}
      </button>

      <aside className="hidden lg:block w-64 shrink-0">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-[85%] max-w-sm overflow-y-auto bg-bg border-l border-white/10 p-6">
            <div className="flex justify-end mb-4">
              <button
                onClick={() => setMobileOpen(false)}
                className="text-text-dim hover:text-text text-sm uppercase tracking-wide"
              >
                Close ✕
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}