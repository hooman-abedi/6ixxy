const items = [
    {
      title: "Discreet shipping",
      desc: "Plain packaging, no branding on the outside",
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="1" y="7" width="13" height="10" /><path d="M14 10h4l4 4v3h-8z" /><circle cx="6" cy="19" r="1.6" /><circle cx="18" cy="19" r="1.6" /></svg>,
    },
    {
      title: "Lab-tested liquids",
      desc: "COAs available on request for every e-liquid",
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 2h6v6l5 9a2 2 0 0 1-2 3H6a2 2 0 0 1-2-3l5-9z" /><line x1="9" y1="11" x2="15" y2="11" /></svg>,
    },
    {
      title: "Local pickup",
      desc: "Order online, grab it in store the same day",
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 9l1.5-5h15L21 9" /><path d="M3 9v10a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V9" /><path d="M3 9h18" /><path d="M9 13h6" /></svg>,
    },
    {
      title: "Rewards that stack",
      desc: "Every completed order earns a 5% off coupon",
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 8c-1.5-3-6-3-6 .5S9 12 12 14c3-2 6-5 6-5.5S13.5 5 12 8z" /><path d="M3 14h18v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" /><path d="M3 14l2-4h14l2 4" /></svg>,
    },
  ];
  
  export function TrustStrip() {
    return (
      <section className="w-full border-b border-white/5 bg-bg">
        <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-9 grid gap-7 grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))]">
          {items.map((item) => (
            <div key={item.title} className="flex gap-3.5 items-start">
              <span className="text-accent-2 shrink-0 mt-0.5">{item.icon}</span>
              <div>
                <div className="font-bold text-sm mb-1">{item.title}</div>
                <div className="text-[13px] text-text-dim leading-relaxed">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }