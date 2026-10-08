import Link from "next/link";

const tiles = [
  { name: "E-Liquids", href: "/categories/e-liquids", span: "sm:col-span-2 sm:row-span-2", glow: "bg-white/5" },
  { name: "Disposables", href: "/categories/disposables", span: "", glow: "bg-accent-2/15" },
  { name: "Pod Systems", href: "/categories/pod-systems", span: "", glow: "bg-accent/10" },
  { name: "Nic Salts", href: "/categories/nic-salts", span: "sm:col-span-2", glow: "bg-white/5" },
  { name: "Accessories", href: "/categories/accessories", span: "", glow: "bg-accent-2/15" },
];

export function CategoryGrid() {
  return (
    <section className="w-full px-6 sm:px-10 py-16 sm:py-[72px] bg-bg">
      <div className="mx-auto max-w-[1240px]">
        <div className="flex justify-between items-end flex-wrap gap-3 mb-7">
          <h2 className="font-display font-bold text-[28px] sm:text-[30px]">Shop by category</h2>
          <Link href="/categories" className="text-sm font-semibold text-text-dim hover:text-accent transition-colors">View all categories →</Link>
        </div>
        <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] auto-rows-[140px]">
          {tiles.map((tile) => (
            <Link
              key={tile.name}
              href={tile.href}
              className={`relative rounded-2xl border border-white/10 bg-gradient-to-br from-[#191720] to-[#0E0D11] overflow-hidden flex items-end p-5 transition-transform hover:-translate-y-1 hover:border-accent ${tile.span}`}
            >
              <div aria-hidden className={`absolute -top-10 -right-10 w-40 h-40 rounded-full blur-2xl ${tile.glow}`} />
              <span className="relative font-display font-semibold text-lg">{tile.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}