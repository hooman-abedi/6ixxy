import { StaticPageLayout } from "@/components/StaticPageLayout";

const FAQS = [
  {
    q: "When will I receive my order?",
    a: "The shipping estimate shown at checkout matches what's on your order confirmation email — if that ever changes, we'll reach out directly.",
  },
  {
    q: "Can I cancel or change an order after placing it?",
    a: "Yes, as long as it hasn't shipped yet — contact us right away and we'll sort it out. Once an order has shipped, it can no longer be cancelled.",
  },
  {
    q: "How do I get an invoice for my order?",
    a: "Invoices aren't emailed automatically. Log into your account and open Order History to view or download one for any past order.",
  },
  {
    q: "Do I need to verify my age to order?",
    a: "Yes — all nicotine products are restricted to customers who meet the legal vaping age in their province. See our Age Verification Policy for details.",
  },
  {
    q: "Can I pick up in store instead of shipping?",
    a: "Yes, in-store pickup is available at checkout as an alternative to delivery.",
  },
];

export default function FaqPage() {
  return (
    <StaticPageLayout eyebrow="Support" title="Frequently asked questions">
      <div className="flex flex-col gap-3">
        {FAQS.map((item) => (
          <details key={item.q} className="rounded-2xl border border-text/10 bg-bg-card p-4 group">
            <summary className="font-display font-semibold text-text cursor-pointer list-none flex items-center justify-between">
              {item.q}
              <span className="text-text-faint group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-3 text-sm">{item.a}</p>
          </details>
        ))}
      </div>
    </StaticPageLayout>
  );
}