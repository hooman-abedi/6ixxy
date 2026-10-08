import { EmptyState } from "@/components/ui/EmptyState";
import { LinkButton } from "@/components/ui/Button";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <main className="min-h-screen bg-bg text-text">
      <div className="mx-auto max-w-[1240px] px-6 sm:px-10 py-16 flex flex-col items-center">
        <EmptyState
          title="This category page is coming soon"
          description={`We&apos;re still building a dedicated page for "${slug.replace(/-/g, " ")}". Use Shop All and the Brand/Flavor filters for now.`}
        />
        <LinkButton href="/shop">Shop all products</LinkButton>
      </div>
    </main>
  );
}