import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/Button";

export default function DealsPage() {
  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
        <EmptyState title="Deals are coming soon" description="We&apos;re still setting up promotions. Check back soon." />
        <LinkButton href="/shop">Browse the shop</LinkButton>
      </div>
    </main>
  );
}