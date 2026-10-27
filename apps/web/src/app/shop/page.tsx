import { getFilterOptions, getProducts, ProductFilters } from "@/lib/api";
import FilterSidebar from "@/components/shop/FilterSidebar";
import ActiveFilterChips from "@/components/shop/ActiveFilterChips";
import ProductGrid from "@/components/shop/ProductGrid";

function parseList(value: string | string[] | undefined): string[] | undefined {
  if (!value) return undefined;
  const str = Array.isArray(value) ? value[0] : value;
  return str.split(",").filter(Boolean);
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;

  const filters: ProductFilters = {
    brand: parseList(params.brand),
    flavor: parseList(params.flavor),
    iceType: parseList(params.iceType),
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    inStock: params.inStock === "true",
    search: typeof params.search === "string" ? params.search : undefined,
  };

  const [products, filterOptions] = await Promise.all([getProducts(filters), getFilterOptions()]);

  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="w-full bg-accent">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-12 lg:py-16 flex flex-col gap-2">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-white/80">Shop All</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white">Every flavor. Every edge.</h1>
          <p className="text-white/80">
            {products.length} product{products.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-10 lg:py-14">
        <ActiveFilterChips />

        <div className="flex flex-col lg:flex-row gap-8">
          <FilterSidebar filterOptions={filterOptions} />
          <ProductGrid products={products} />
        </div>
      </div>
    </main>
  );
}