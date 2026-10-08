import Image from "next/image";
import Link from "next/link";

export function Hero() {
  return (
    <section className="relative overflow-hidden w-full min-h-[560px] bg-[#0D0C10] border-b border-white/5">
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 64px)" }}
      />
      <div aria-hidden className="absolute -top-28 -right-28 w-[420px] h-[420px] rounded-full bg-accent opacity-20 blur-3xl" />

      <div className="relative mx-auto max-w-[1240px] px-6 sm:px-10 py-20 sm:py-[88px] flex flex-wrap items-center gap-10">
        <div className="flex-1 min-w-[280px] basis-[440px]">
          <span className="inline-block text-xs font-bold tracking-[1.5px] uppercase text-accent-2 bg-accent-2/10 border border-accent-2/35 px-3 py-1.5 rounded-full mb-5">
            New flavor drop every Friday
          </span>
          <h1 className="font-display font-bold text-[42px] sm:text-[56px] leading-[1.05] mb-5">
            Flavor hits<br />different when<br />it&apos;s <span className="text-accent">6ixxy</span>.
          </h1>
          <p className="text-[17px] leading-relaxed text-text-dim max-w-[460px] mb-8">
            Curated e-liquids, disposables and hardware — every completed order earns a stackable reward coupon, and everything ships in plain, discreet packaging.
          </p>
          <div className="flex gap-4 flex-wrap">
            <Link href="/best-sellers" className="bg-accent text-bg font-display font-bold text-[15px] px-7 py-4 rounded-[10px] inline-block transition-transform hover:-translate-y-0.5 animate-pulse-glow">
              Shop best sellers
            </Link>
            <Link href="/flavors" className="border border-white/20 text-text font-display font-semibold text-[15px] px-7 py-4 rounded-[10px] inline-block hover:border-accent hover:text-accent transition-colors">
              Explore flavors
            </Link>
          </div>
        </div>

        <div className="flex-1 min-w-[260px] basis-[320px] flex justify-center">
          <span className="inline-flex items-center bg-white rounded-[20px] px-8 py-7 shadow-[0_30px_80px_-20px_var(--color-accent)]">
            <Image src="/logo.png" alt="6ixxy vape" width={420} height={95} className="h-[90px] sm:h-[110px] w-auto" />
          </span>
        </div>
      </div>
    </section>
  );
}