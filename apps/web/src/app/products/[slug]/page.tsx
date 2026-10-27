import Image from "next/image";
import { notFound } from "next/navigation";
import { getProduct, getProductReviews, ApiError } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import AddToCartForm from "@/components/product/AddToCartForm";
import ReviewsSection from "@/components/product/ReviewsSection";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product;
  try {
    product = await getProduct(slug);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    throw err;
  }

  const reviews = await getProductReviews(product.id);
  const image = product.images?.[0]?.url;
  const outOfStock = product.stock <= 0;
  const avgRating =
    reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null;

  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-text/10 bg-bg-raised">
            {image ? (
              <Image src={image} alt={product.name} fill className="object-cover" priority />
            ) : (
              <div className="flex h-full items-center justify-center text-text-faint text-sm">No image</div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-1.5">
              {product.brand && <Badge tone="accent-2">{product.brand.name}</Badge>}              {product.iceType && (
                <Badge tone={product.iceType === "ICE" ? "accent-2" : "neutral"}>
                  {product.iceType === "ICE" ? "❄ Ice" : "Regular"}
                </Badge>
              )}
              {outOfStock && <Badge tone="neutral">Sold out</Badge>}
            </div>

            <h1 className="font-display text-3xl md:text-4xl font-bold">{product.name}</h1>

            {avgRating !== null && (
              <div className="flex items-center gap-2 text-sm text-text-dim">
                <span className="text-accent-2 font-semibold">{avgRating.toFixed(1)} ★</span>
                <span>
                  ({reviews.length} review{reviews.length === 1 ? "" : "s"})
                </span>
              </div>
            )}

            <span className="font-display text-2xl font-bold">${Number(product.price).toFixed(2)}</span>

            {product.description && <p className="text-text-dim leading-relaxed">{product.description}</p>}

            <div className="flex flex-wrap gap-4 text-sm text-text-dim">
              {product.flavor && (
                <span>
                  Flavor: <span className="text-text">{product.flavor}</span>
                </span>
              )}
              {product.nicotineStrengthMg != null && (
                <span>
                  Nicotine: <span className="text-text">{product.nicotineStrengthMg}mg</span>
                </span>
              )}
              {product.puffCount != null && (
                <span>
                  Puffs: <span className="text-text">{product.puffCount}</span>
                </span>
              )}
            </div>

            <AddToCartForm product={product} />
          </div>
        </div>

        <ReviewsSection productId={product.id} initialReviews={reviews} />
      </div>
    </main>
  );
}