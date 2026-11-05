import { StaticPageLayout } from "@/components/StaticPageLayout";

export default function TermsPage() {
  return (
    <StaticPageLayout eyebrow="Company" title="Terms of service">
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Agreement</h2>
        <p>
          By using this site or placing an order, you agree to these terms. If you don&apos;t agree with any
          part of them, please don&apos;t use the site.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Eligibility</h2>
        <p>
          Our products contain nicotine and are restricted to customers who meet the legal age for vaping
          products in their province. By creating an account or placing an order, you confirm you meet that
          requirement.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Orders & pricing</h2>
        <p>
          Product availability, pricing, and descriptions are subject to change without notice. We reserve
          the right to refuse or cancel any order, including for suspected fraud or an obvious pricing error.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Your account</h2>
        <p>
          You&apos;re responsible for keeping your account credentials secure and for all activity under your
          account.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Returns</h2>
        <p>
          See our <a href="/returns" className="text-accent-2 hover:underline">Refund & Returns Policy</a> for
          details on returns and exchanges.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Limitation of liability</h2>
        <p>
          To the extent permitted by law, 6ixxy isn&apos;t liable for any indirect or incidental damages
          arising from your use of the site or our products.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Governing law</h2>
        <p>These terms are governed by the laws of Ontario, Canada.</p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Changes</h2>
        <p>We may update these terms from time to time; continued use of the site means you accept the current version.</p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Contact</h2>
        <p>
          Questions about these terms can be sent through our{" "}
          <a href="/contact" className="text-accent-2 hover:underline">Contact page</a>.
        </p>
      </section>
    </StaticPageLayout>
  );
}