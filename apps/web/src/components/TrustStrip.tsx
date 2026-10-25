import { LinkButton } from "@/components/ui/Button";

const items = [
  "Discreet shipping",
  "Lab-tested liquids",
  "Local pickup today",
  "5% back every order",
];

export function TrustStrip() {
  return (
    <section className="w-full bg-mint px-6 sm:px-10 py-20 text-center">
      <div className="mx-auto max-w-[720px]">
        <h2 className="font-display font-bold text-4xl mb-5">Why 6ixxy?</h2>
        <p className="text-[16px] leading-relaxed text-text mb-8">
          Every e-liquid is lab-tested with COAs available on request, every completed order earns a stackable 5% reward coupon, and everything ships in plain, unbranded packaging — or grab it same-day at local pickup.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {items.map((item) => (
            <span key={item} className="text-xs font-bold border border-text rounded-full px-5 py-2.5 bg-bg">
              {item}
            </span>
          ))}
        </div>
        <LinkButton href="/shop" variant="dark">Find your flavor</LinkButton>
      </div>
    </section>
  );
}