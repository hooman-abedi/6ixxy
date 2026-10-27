import Image from "next/image";
import Link from "next/link";
import { Product } from "@/lib/api";

export default function ProductCard({ product }: { product: Product }) {
  const image = product.images?.[0]?.url;
  const outOfStock = product.stock <= 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-text/10 bg-bg-card transition-colors hover:border-accent-2/50"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-bg-raised">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-text-faint text-sm">No image</div>
        )}

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.iceType && (
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                product.iceType === "ICE" ? "bg-accent-2 text-bg" : "bg-bg-card text-text border border-text/10"
              }`}
            >
              {product.iceType === "ICE" ? "❄ Ice" : "Regular"}
            </span>
          )}
          {outOfStock && (
            <span className="rounded-full bg-text/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
              Sold out
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
                {product.brand && (
          <span className="text-[11px] uppercase tracking-[0.15em] text-accent-2">{product.brand.name}</span>
        )}
        <h3 className="font-display font-bold text-text leading-snug">{product.name}</h3>
        {product.flavor && <span className="text-sm text-text-dim">{product.flavor}</span>}
        <div className="mt-auto pt-3 flex items-center justify-between">
          <span className="font-display text-lg font-bold text-text">
            ${Number(product.price).toFixed(2)}
          </span>
          {product.puffCount && <span className="text-xs text-text-dim">{product.puffCount} puffs</span>}
        </div>
      </div>
    </Link>
  );
}