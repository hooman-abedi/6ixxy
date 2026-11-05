import Link from "next/link";
import { getShopSettings } from "@/lib/api";

const columns = [
  { title: "Shop", links: [["Disposables", "/categories/disposables"], ["E-Liquid Collection", "/categories/e-liquid-collection"], ["Pod Systems", "/categories/pod-systems"], ["Starter Kits", "/categories/starter-kits"], ["Vape Kit", "/categories/vape-kit"]] },
  { title: "Support", links: [["Track your order", "/orders/track"], ["Returns", "/returns"], ["Contact us", "/contact"], ["FAQ", "/faq"]] },
  { title: "Company", links: [["About 6ixxy", "/about"], ["Privacy policy", "/privacy"], ["Terms of service", "/terms"], ["Age verification policy", "/age-policy"]] },
];

export async function Footer() {
  const settings = await getShopSettings().catch(() => null);
  const year = new Date().getFullYear();
  const metaParts = [
    `© ${year} ${settings?.name ?? "6ixxy"}`,
    settings?.address,
    settings?.hours,
  ].filter(Boolean);

  return (
    <footer className="w-full bg-bg px-6 sm:px-10 pt-14 border-t border-text/10">
      <div className="mx-auto max-w-[1240px] grid gap-8 pb-10 border-b border-text/10 grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))]">
        <div>
          <span className="font-display font-bold text-xl text-text mb-3.5 block">6ixxy<span className="text-accent">.</span></span>
          <p className="text-[13px] text-text-dim leading-relaxed max-w-[220px]">
            Curated vape flavors and hardware, picked up in store or shipped to your door.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <div className="text-[13px] font-bold mb-3.5">{col.title}</div>
            <div className="flex flex-col gap-2.5 text-[13px] text-text-dim">
              {col.links.map(([label, href]) => (
                <Link key={label} href={href} className="hover:text-accent transition-colors">{label}</Link>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-[1240px] py-5 flex justify-between items-center gap-3 flex-wrap text-xs text-text-faint">
        <span>{metaParts.join(" · ")}</span>
        <div className="flex gap-4">
          <Link href="https://instagram.com" aria-label="Instagram" className="hover:text-accent transition-colors">Instagram</Link>
          <Link href="https://tiktok.com" aria-label="TikTok" className="hover:text-accent transition-colors">TikTok</Link>
        </div>
      </div>
      <div className="w-full bg-text py-3.5 text-center">
        <p className="max-w-[760px] mx-auto text-xs text-pink-pastel leading-relaxed">
          You must be 21+ (or the legal vaping age where you live) to purchase nicotine products from 6ixxy. By using this site you confirm you meet that requirement. These products contain nicotine, an addictive chemical.
        </p>
      </div>
    </footer>
  );
}