import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { TrustStrip } from "@/components/TrustStrip";
import { CategoryGrid } from "@/components/CategoryGrid";
import { BestSellers } from "@/components/BestSellers";
import { CouponBanner } from "@/components/CouponBanner";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex flex-col w-full">
      <Header />
      <Hero />
      <TrustStrip />
      <CategoryGrid />
      <BestSellers />
      <CouponBanner />
      <Footer />
    </div>
  );
}