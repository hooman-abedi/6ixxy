const products = [
    { name: "Blue Razz Ice 30ml", category: "E-Liquids", price: "$24.99", rating: "★★★★★", reviews: 24, badge: "Best seller" },
    { name: "Mango Ice — 5000 Puffs", category: "Disposables", price: "$18.99", rating: "★★★★☆", reviews: 12 },
    { name: "Tropical Storm 30ml", category: "Nic Salts", price: "$21.99", rating: "★★★★★", reviews: 31 },
    { name: "Starter Pod Kit", category: "Pod Systems", price: "$34.99", rating: "★★★★☆", reviews: 8 },
  ];
  
  export function BestSellers() {
    return (
      <section className="w-full px-6 sm:px-10 py-16 sm:py-[72px] bg-[#0D0C10] border-y border-white/5">
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-7">
            <h2 className="font-display font-bold text-[28px] sm:text-[30px] mb-1.5">Best sellers this week</h2>
            <p className="text-sm text-text-dim">Pulled from real orders — updated every Monday</p>
          </div>
          <div className="grid gap-6 grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))]">
            {products.map((p) => (
              <div key={p.name} className="border border-white/10 rounded-2xl bg-bg-card overflow-hidden flex flex-col transition-transform hover:-translate-y-1 hover:border-accent">
                <div
                  className="relative aspect-square flex items-center justify-center"
                  style={{ backgroundImage: "repeating-linear-gradient(135deg, #1C1B1F, #1C1B1F 10px, #19181C 10px, #19181C 20px)" }}
                >
                  {p.badge && (
                    <span className="absolute top-3 left-3 bg-accent text-bg text-[11px] font-extrabold px-2.5 py-1 rounded-full">{p.badge}</span>
                  )}
                  <span className="text-xs text-text-faint">Product photo</span>
                </div>
                <div className="p-4 flex flex-col gap-1.5 flex-1">
                  <span className="text-[11px] font-bold tracking-wide uppercase text-accent-2">{p.category}</span>
                  <h3 className="font-display font-bold text-base">{p.name}</h3>
                  <span className="text-sm text-[#D9D7DE]" aria-label={`${p.reviews} customer reviews`}>
                    {p.rating} <span className="text-text-faint">({p.reviews})</span>
                  </span>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xl font-extrabold text-accent">{p.price}</span>
                  </div>
                  <button type="button" className="mt-2 border border-white/20 bg-transparent text-text font-bold text-[13px] py-2.5 rounded-lg hover:border-accent hover:text-accent transition-colors">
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