import { getShopSettings } from "@/lib/api";
import { StaticPageLayout } from "@/components/StaticPageLayout";

export default async function ContactPage() {
  const settings = await getShopSettings().catch(() => null);

  return (
    <StaticPageLayout eyebrow="Get in touch" title="Contact us">
      <section className="flex flex-col gap-4">
        {settings?.address && (
          <div>
            <h2 className="font-display text-sm font-bold text-text uppercase tracking-wide mb-1">Address</h2>
            <p>{settings.address}</p>
          </div>
        )}
        {settings?.phone && (
          <div>
            <h2 className="font-display text-sm font-bold text-text uppercase tracking-wide mb-1">Phone</h2>
            <p>
              <a href={`tel:${settings.phone}`} className="text-accent-2 hover:underline">{settings.phone}</a>
            </p>
          </div>
        )}
        {settings?.email && (
          <div>
            <h2 className="font-display text-sm font-bold text-text uppercase tracking-wide mb-1">Email</h2>
            <p>
              <a href={`mailto:${settings.email}`} className="text-accent-2 hover:underline">{settings.email}</a>
            </p>
          </div>
        )}
        {settings?.hours && (
          <div>
            <h2 className="font-display text-sm font-bold text-text uppercase tracking-wide mb-1">Hours</h2>
            <p>{settings.hours}</p>
          </div>
        )}
        {!settings?.address && !settings?.phone && !settings?.email && (
          <p>Contact details haven&apos;t been added yet — check back soon.</p>
        )}
      </section>
    </StaticPageLayout>
  );
}