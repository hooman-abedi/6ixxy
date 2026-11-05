import { ReactNode } from "react";

export function StaticPageLayout({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="w-full bg-accent-2">
        <div className="mx-auto max-w-[760px] px-6 sm:px-10 py-12 lg:py-16 flex flex-col gap-2">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-white/80">{eyebrow}</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white">{title}</h1>
          {subtitle && <p className="text-white/80 max-w-[560px]">{subtitle}</p>}
        </div>
      </div>
      <div className="mx-auto max-w-[760px] px-6 sm:px-10 py-12 lg:py-16 flex flex-col gap-8 text-text-dim leading-relaxed">
        {children}
      </div>
    </main>
  );
}