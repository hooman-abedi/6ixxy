import Link from "next/link";
import { LinkButton } from "@/components/ui/Button";

export function Hero() {
  return (
    <section className="w-full flex flex-wrap min-h-[600px]">
      <div className="flex-1 min-w-[320px] basis-[440px] bg-accent relative overflow-hidden flex items-center px-10 sm:px-16 py-16">
        <svg aria-hidden className="absolute top-14 left-12" width="26" height="26" viewBox="0 0 24 24" fill="#FFF8F0"><path d="M12 0l2 10 10 2-10 2-2 10-2-10L0 12l10-2z" /></svg>
        <svg aria-hidden className="absolute top-32 right-16" width="40" height="40" viewBox="0 0 24 24" fill="#FFF8F0"><path d="M12 0l2 10 10 2-10 2-2 10-2-10L0 12l10-2z" /></svg>
        <svg aria-hidden className="absolute bottom-16 left-24" width="18" height="18" viewBox="0 0 24 24" fill="#FFF8F0"><path d="M12 0l2 10 10 2-10 2-2 10-2-10L0 12l10-2z" /></svg>

        <div className="relative max-w-[460px]">
          <h1 className="font-display font-bold text-[48px] sm:text-[58px] leading-[1.05] text-text mb-5">
            Come taste<br />with us
          </h1>
          <p className="text-[16px] leading-relaxed text-plum max-w-[380px] mb-8">
            Curated e-liquids, disposables and hardware — every completed order earns a stackable reward coupon, and everything ships in plain, discreet packaging.
          </p>
          <LinkButton href="/best-sellers" variant="dark">Shop best sellers</LinkButton>
        </div>
      </div>

      <div className="flex-1 min-w-[320px] basis-[440px] relative bg-[#1C140E]" style={{ backgroundImage: "radial-gradient(ellipse at 40% 30%, rgba(255,201,120,0.35), transparent 60%)" }}>
        <div className="absolute inset-0 flex items-center justify-center text-center px-10">
          <span className="text-white/35 text-[13px] max-w-[260px]">
            [Warm, bokeh-lit photography — hand holding a 6ixxy disposable, candlelight tones]
          </span>
        </div>
        <div className="absolute top-10 right-10 w-[88px] h-[88px]">
          <svg viewBox="0 0 100 100" width="88" height="88">
            <polygon points="50 2 61 18 79 8 82 28 100 32 90 50 100 68 82 72 79 92 61 82 50 98 39 82 21 92 18 72 0 68 10 50 0 32 18 28 21 8 39 18" fill="#3FF2D0" transform="rotate(8 50 50)" />
          </svg>
          <span className="font-display absolute inset-0 flex items-center justify-center text-center text-[13px] font-semibold text-text leading-tight" style={{ transform: "rotate(8deg)" }}>
            new<br />drop
          </span>
        </div>
      </div>
    </section>
  );
}