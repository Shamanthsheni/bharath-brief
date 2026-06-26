export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 space-y-4 animate-pulse">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="skeleton h-5 w-20 rounded-full" />
        <div className="skeleton h-5 w-12 rounded" />
      </div>

      {/* Title */}
      <div className="space-y-2">
        <div className="skeleton h-5 w-full rounded" />
        <div className="skeleton h-5 w-3/4 rounded" />
      </div>

      {/* Urgency meter */}
      <div className="skeleton h-1 w-2/3 rounded-full" />

      {/* Description */}
      <div className="space-y-2">
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-5/6 rounded" />
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between pt-2">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-4 w-20 rounded" />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <div className="skeleton h-3 w-28 rounded" />
        <div className="skeleton h-3 w-16 rounded" />
      </div>
    </div>
  );
}
