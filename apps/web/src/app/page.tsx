import { Hero } from "@/components/Hero";
import { TrustStrip } from "@/components/TrustStrip";
import { CategoryGrid } from "@/components/CategoryGrid";
import { BestSellers } from "@/components/BestSellers";
import { CouponBanner } from "@/components/CouponBanner";

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      <Hero />
      <TrustStrip />
      <CategoryGrid />
      <BestSellers />
      <CouponBanner />
    </div>
  );
}