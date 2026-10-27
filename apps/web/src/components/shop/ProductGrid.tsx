import { Product } from "@/lib/api";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 text-center">
        <p className="font-display text-xl font-bold text-text mb-2">No products match those filters</p>
        <p className="text-text-dim text-sm">Try clearing a filter or two.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),280px))] gap-5">
            {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}