"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const LABELS: Record<string, string> = {
  brand: "Brand",
  flavor: "Flavor",
  iceType: "Type",
};

export default function ActiveFilterChips() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const chips: { key: string; value: string; display: string }[] = [];

  for (const key of ["brand", "flavor", "iceType"]) {
    const raw = searchParams.get(key);
    if (!raw) continue;
    for (const value of raw.split(",").filter(Boolean)) {
      chips.push({ key, value, display: `${LABELS[key]}: ${value}` });
    }
  }
  if (searchParams.get("inStock") === "true") {
    chips.push({ key: "inStock", value: "true", display: "In stock only" });
  }
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  if (minPrice || maxPrice) {
    chips.push({ key: "price", value: "price", display: `Price: $${minPrice ?? "0"} – $${maxPrice ?? "∞"}` });
  }

  if (chips.length === 0) return null;

  function removeChip(key: string, value: string) {
    const sp = new URLSearchParams(searchParams.toString());
    if (key === "price") {
      sp.delete("minPrice");
      sp.delete("maxPrice");
    } else if (key === "inStock") {
      sp.delete("inStock");
    } else {
      const current = (sp.get(key) ?? "").split(",").filter(Boolean);
      const next = current.filter((v) => v !== value);
      if (next.length) sp.set(key, next.join(","));
      else sp.delete(key);
    }
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {chips.map((chip) => (
        <button
          key={`${chip.key}-${chip.value}`}
          onClick={() => removeChip(chip.key, chip.value)}
          className="flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs text-text hover:border-accent transition-colors"
        >
          {chip.display}
          <span className="text-accent">✕</span>
        </button>
      ))}
    </div>
  );
}