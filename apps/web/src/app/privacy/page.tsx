import { StaticPageLayout } from "@/components/StaticPageLayout";

export default function PrivacyPage() {
  return (
    <StaticPageLayout eyebrow="Company" title="Privacy policy">
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">What we collect</h2>
        <p>
          When you create an account or place an order, we collect your name, email, phone number, shipping
          address, and order history so we can fulfill orders and provide support. We also use cookies and
          basic analytics to understand how the site is used and improve it over time.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Payments</h2>
        <p>
          Payments are handled by our payment provider, who processes your card details directly under their
          own security standards. We never see or store your full card number on our own servers.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">How we use your information</h2>
        <p>
          Your information is used to process and ship orders, send order updates, provide customer support,
          and — only if you opt in — send you updates about new products or promotions. We don&apos;t sell
          your personal information to third parties.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Age requirement</h2>
        <p>
          You must be the legal age to purchase vaping products in your province to create an account or
          place an order with us.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Your rights</h2>
        <p>
          You can request a copy of the personal information we hold about you, ask us to correct it, or ask
          us to delete it (except where we&apos;re required to keep it for legal or accounting reasons) by
          contacting us.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Changes to this policy</h2>
        <p>
          We may update this policy from time to time. Material changes will be noted on this page.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Contact</h2>
        <p>
          Questions about this policy or your data can be sent through our{" "}
          <a href="/contact" className="text-accent-2 hover:underline">Contact page</a>.
        </p>
      </section>
    </StaticPageLayout>
  );
}