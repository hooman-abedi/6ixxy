import { StaticPageLayout } from "@/components/StaticPageLayout";

export default function AboutPage() {
  return (
    <StaticPageLayout eyebrow="Company" title="About 6ixxy">
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Our story</h2>
        <p>
          6ixxy opened because we wanted a vape shop that actually felt like a community hub, not just a
          counter — somewhere people could come in, talk through what they&apos;re looking for, and leave with
          something that actually fits how they vape.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">What we carry</h2>
        <p>
          Disposables, e-liquids, pod systems, starter kits, and hardware from established, trusted brands —
          curated for both people just starting out and long-time enthusiasts who know exactly what they want.
        </p>
      </section>
      <section>
        <h2 className="font-display text-xl font-bold text-text mb-2">Get in touch</h2>
        <p>
          Visit us in store, call or email, or shop anytime right here on the site. See our{" "}
          <a href="/contact" className="text-accent-2 hover:underline">Contact page</a> for details.
        </p>
      </section>
    </StaticPageLayout>
  );
}