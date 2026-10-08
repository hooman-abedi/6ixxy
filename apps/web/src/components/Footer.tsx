import Link from "next/link";
import Image from "next/image";

const columns = [
  { title: "Shop", links: [["E-Liquids", "/categories/e-liquids"], ["Disposables", "/categories/disposables"], ["Pod Systems", "/categories/pod-systems"], ["Accessories", "/categories/accessories"]] },
  { title: "Support", links: [["Track your order", "/orders/track"], ["Returns", "/returns"], ["Contact us", "/contact"], ["FAQ", "/faq"]] },
  { title: "Company", links: [["About 6ixxy", "/about"], ["Privacy policy", "/privacy"], ["Terms of service", "/terms"], ["Age verification policy", "/age-policy"]] },
];

export function Footer() {
  return (
    <footer className="w-full bg-bg px-6 sm:px-10 pt-14">
      <div className="mx-auto max-w-[1240px] grid gap-8 pb-10 border-b border-white/10 grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))]">
        <div>
          <span className="inline-flex items-center bg-white rounded-md px-2.5 py-1 mb-3.5">
            <Image src="/logo.png" alt="6ixxy vape" width={90} height={20} className="h-[18px] w-auto" />
          </span>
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
        <span>© 2026 6ixxy · [Your store address] · [Store hours]</span>
        <div className="flex gap-4">
          <Link href="https://instagram.com" aria-label="Instagram" className="hover:text-accent transition-colors">Instagram</Link>
          <Link href="https://tiktok.com" aria-label="TikTok" className="hover:text-accent transition-colors">TikTok</Link>
        </div>
      </div>
      <div className="w-full bg-bg-raised py-3.5 text-center">
        <p className="max-w-[760px] mx-auto text-xs text-text-faint leading-relaxed">
          You must be 21+ (or the legal vaping age where you live) to purchase nicotine products from 6ixxy. By using this site you confirm you meet that requirement. These products contain nicotine, an addictive chemical.
        </p>
      </div>
    </footer>
  );
}