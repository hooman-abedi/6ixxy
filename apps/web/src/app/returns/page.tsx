import { StaticPageLayout } from "@/components/StaticPageLayout";

export default function ReturnsPage() {
  return (
    <StaticPageLayout eyebrow="Support" title="Refund & returns policy">
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Return window</h2>
        <p>
          You have 30 days from delivery to request a return or exchange on eligible items. After 30 days,
          we&apos;re unable to offer a refund or exchange.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">What can be returned</h2>
        <p>
          Hardware (devices, pod systems, kits) can be returned unused, in its original packaging, with proof
          of purchase. For health and safety reasons, opened e-liquids, used disposables, and used pods or
          coils cannot be returned or exchanged unless they arrived defective or damaged.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Defective or damaged items</h2>
        <p>
          If something arrives faulty or damaged, contact us with your order number and we&apos;ll arrange a
          replacement or refund at no cost to you.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">How refunds work</h2>
        <p>
          Once we receive and inspect your return, we&apos;ll email you to confirm it&apos;s approved. Approved
          refunds are issued back to your original payment method and may take a few business days to appear.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Questions</h2>
        <p>
          Reach out any time through our <a href="/contact" className="text-accent-2 hover:underline">Contact page</a>.
        </p>
      </section>
    </StaticPageLayout>
  );
}