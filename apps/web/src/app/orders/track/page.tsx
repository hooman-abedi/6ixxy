import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/Button";

export default function TrackOrderPage() {
  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
        <EmptyState title="Order tracking coming soon" description="Your order history will show up here once checkout is built." />
        <LinkButton href="/shop">Back to shop</LinkButton>
      </div>
    </main>
  );
}