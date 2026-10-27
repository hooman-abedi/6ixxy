import { getBrand, getProducts, ApiError } from "@/lib/api";
import ProductGrid from "@/components/shop/ProductGrid";
import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/Button";

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let brand;
  try {
    brand = await getBrand(slug);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      brand = null;
    } else {
      throw err;
    }
  }

  if (!brand) {
    return (
      <main className="min-h-screen bg-bg text-text">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
          <EmptyState title="Brand not found" description="We couldn't find that brand." />
          <LinkButton href="/shop">Shop all products</LinkButton>
        </div>
      </main>
    );
  }

  const products = await getProducts({ brand: [brand.name] });

  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="w-full bg-accent-2">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-12 lg:py-16 flex flex-col gap-2">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-white/80">Brand</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white">{brand.name}</h1>
          <p className="text-white/80">
            {products.length} product{products.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-10 lg:py-14">
        <ProductGrid products={products} />
      </div>
    </main>
  );
}