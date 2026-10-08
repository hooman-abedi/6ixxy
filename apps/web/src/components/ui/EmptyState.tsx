export function EmptyState({
    title,
    description,
  }: {
    title: string;
    description?: string;
  }) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center gap-4">
        <div>
          <p className="font-display text-xl font-bold text-text mb-2">{title}</p>
          {description && <p className="text-text-dim text-sm max-w-sm mx-auto">{description}</p>}
        </div>
      </div>
    );
  }