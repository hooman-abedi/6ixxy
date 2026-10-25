const products = [
  { name: "Blue Razz Ice 30ml", category: "E-Liquids", price: "$24.99", rating: "★★★★★", reviews: 24, badge: true },
  { name: "Mango Ice — 5000 Puffs", category: "Disposables", price: "$18.99", rating: "★★★★☆", reviews: 12 },
  { name: "Tropical Storm 30ml", category: "Nic Salts", price: "$21.99", rating: "★★★★★", reviews: 31 },
  { name: "Starter Pod Kit", category: "Pod Systems", price: "$34.99", rating: "★★★★☆", reviews: 8 },
];

export function BestSellers() {
  return (
    <section className="w-full px-6 sm:px-10 py-16 sm:py-[72px] bg-bg-raised border-y border-text/10">
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-7">
          <h2 className="font-display font-bold text-[28px] sm:text-[30px] mb-1.5">Best sellers this week</h2>
          <p className="text-sm text-text-dim">Pulled from real orders — updated every Monday</p>
        </div>
        <div className="grid gap-6 grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))]">
          {products.map((p) => (
            <div key={p.name} className="border border-text/10 rounded-2xl bg-bg-card overflow-hidden flex flex-col relative transition-transform hover:-translate-y-1">
              <div
                className="relative aspect-square flex items-center justify-center"
                style={{ backgroundImage: "repeating-linear-gradient(135deg, #EDE6DA, #EDE6DA 10px, #E5DCCC 10px, #E5DCCC 20px)" }}
              >
                <span className="text-xs text-text-faint">Product photo</span>
              </div>
              {p.badge && (
                <div className="absolute top-2.5 left-2.5 w-[58px] h-[58px]">
                  <svg viewBox="0 0 100 100" width="58" height="58">
                    <polygon points="50 2 61 18 79 8 82 28 100 32 90 50 100 68 82 72 79 92 61 82 50 98 39 82 21 92 18 72 0 68 10 50 0 32 18 28 21 8 39 18" fill="#FF2E7E" transform="rotate(-8 50 50)" />
                  </svg>
                  <span className="font-display absolute inset-0 flex items-center justify-center text-center text-[9px] font-bold text-white leading-tight" style={{ transform: "rotate(-8deg)" }}>
                    BEST<br />SELLER
                  </span>
                </div>
              )}
              <div className="p-4 flex flex-col gap-1.5 flex-1">
                <span className="text-[11px] font-bold tracking-wide uppercase text-accent-2">{p.category}</span>
                <h3 className="font-display font-bold text-base">{p.name}</h3>
                <span className="text-sm text-text" aria-label={`${p.reviews} customer reviews`}>
                  {p.rating} <span className="text-text-faint">({p.reviews})</span>
                </span>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xl font-extrabold text-accent">{p.price}</span>
                </div>
                <button type="button" className="mt-2 border border-text/20 bg-transparent text-text font-bold text-[13px] py-2.5 rounded-lg hover:border-text/40 transition-colors">
                  Add to cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}