import { LinkButton } from "@/components/ui/Button";

export function CouponBanner() {
  return (
    <section className="w-full px-6 sm:px-10 py-14 bg-accent">
      <div className="mx-auto max-w-[1240px] flex justify-between items-center gap-6 flex-wrap">
        <div className="max-w-[520px]">
          <h3 className="font-display font-bold text-[28px] mb-2 text-text">Every order pays you back</h3>
          <p className="text-[15px] text-plum leading-relaxed">
            Complete an order and we automatically issue a 5% off coupon to your account — stack as many as you&apos;ve earned at checkout.
          </p>
        </div>
        <div className="flex items-center gap-6 flex-wrap">
          <div className="relative w-24 h-24">
            <svg viewBox="0 0 100 100" width="96" height="96">
              <polygon points="50 2 61 18 79 8 82 28 100 32 90 50 100 68 82 72 79 92 61 82 50 98 39 82 21 92 18 72 0 68 10 50 0 32 18 28 21 8 39 18" fill="#1A1023" transform="rotate(6 50 50)" />
            </svg>
            <div className="font-display absolute inset-0 flex flex-col items-center justify-center text-accent-2" style={{ transform: "rotate(6deg)" }}>
              <span className="font-extrabold text-lg leading-none">5%</span>
              <span className="font-bold text-[9px] tracking-wide">OFF</span>
            </div>
          </div>
          <LinkButton href="/register" variant="dark">Create a free account</LinkButton>        </div>
      </div>
    </section>
  );
}