import Link from "next/link";

const tiles = [
  { name: "E-Liquids", href: "/categories/e-liquids", badge: "Popular" },
  { name: "Disposables", href: "/categories/disposables" },
  { name: "Pod Systems", href: "/categories/pod-systems" },
  { name: "Nic Salts", href: "/categories/nic-salts" },
  { name: "Accessories", href: "/categories/accessories" },
];

export function CategoryGrid() {
  return (
    <section className="w-full px-6 sm:px-10 py-16 sm:py-[72px] bg-bg">
      <div className="mx-auto max-w-[1240px]">
        <div className="flex justify-between items-end flex-wrap gap-3 mb-7">
          <h2 className="font-display font-bold text-[28px] sm:text-[30px]">Shop by category</h2>
          <Link href="/categories" className="text-sm font-bold text-text-dim hover:text-accent transition-colors">View all categories →</Link>
        </div>
        <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {tiles.map((tile) => (
            <Link
              key={tile.name}
              href={tile.href}
              className="group flex flex-col items-center gap-3 text-center"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-text/10 bg-bg-raised transition-transform group-hover:-translate-y-1">
                {/* placeholder square — swap for real category/product photography later */}
                <div className="flex h-full w-full items-center justify-center text-text-faint">
                  <span className="font-display text-sm">{tile.name}</span>
                </div>

                {tile.badge && (
                  <span className="absolute right-3 top-3 rounded-full bg-mint px-3 py-1 text-xs font-bold text-text">
                    {tile.badge}
                  </span>
                )}
              </div>

              <span className="font-display font-semibold text-base sm:text-lg">{tile.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}