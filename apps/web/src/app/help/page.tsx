import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/Button";

export default function HelpPage() {
  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
        <EmptyState title="Help center coming soon" description="Need something now? Reach out directly and we&apos;ll get back to you." />
        <LinkButton href="/shop">Back to shop</LinkButton>
      </div>
    </main>
  );
}