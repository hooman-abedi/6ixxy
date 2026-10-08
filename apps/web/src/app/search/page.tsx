import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/Button";

export default function SearchPage() {
  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
        <EmptyState title="Search is coming soon" description="For now, browse and filter everything from the shop page." />
        <LinkButton href="/shop">Browse the shop</LinkButton>
      </div>
    </main>
  );
}