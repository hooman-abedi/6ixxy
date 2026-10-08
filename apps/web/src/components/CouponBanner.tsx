import Link from "next/link";

export function CouponBanner() {
  return (
    <section className="w-full px-6 sm:px-10 py-14" style={{ background: "linear-gradient(120deg, rgba(255,46,126,0.12), rgba(63,242,208,0.07))" }}>
      <div className="mx-auto max-w-[1240px] flex justify-between items-center gap-6 flex-wrap">
        <div className="max-w-[560px]">
          <h3 className="font-display font-bold text-2xl mb-2">Every order pays you back.</h3>
          <p className="text-[15px] text-[#D9D7DE] leading-relaxed">
            Complete an order and we automatically issue a 5% off coupon to your account — stack as many as you&apos;ve earned at checkout.
          </p>
        </div>
        <Link href="/signup" className="bg-accent text-bg font-display font-bold text-[15px] px-7 py-4 rounded-[10px] shrink-0 transition-transform hover:-translate-y-0.5">
          Create a free account
        </Link>
      </div>
    </section>
  );
}