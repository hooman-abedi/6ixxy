import { StaticPageLayout } from "@/components/StaticPageLayout";

export default function AgePolicyPage() {
  return (
    <StaticPageLayout eyebrow="Company" title="Age verification policy">
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Minimum age</h2>
        <p>
          Vaping products contain nicotine, an addictive chemical, and are restricted to adults who have
          reached the legal age to purchase them in their province — 19 or older in Ontario, or the legal
          minimum in your own jurisdiction if higher.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">At account creation and checkout</h2>
        <p>
          By creating an account or placing an order, you confirm that you meet this age requirement. Providing
          false information to bypass this requirement is a violation of our Terms of Service.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">At delivery or pickup</h2>
        <p>
          Orders may require valid government-issued photo ID confirming your age at the time of delivery or
          in-store pickup. Delivery may be refused if ID can&apos;t be provided or doesn&apos;t confirm the
          required age.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Questions</h2>
        <p>
          Reach out through our <a href="/contact" className="text-accent-2 hover:underline">Contact page</a> if
          you have questions about this policy.
        </p>
      </section>
    </StaticPageLayout>
  );
}