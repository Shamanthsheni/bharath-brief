export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-[#E8E2D8] bg-white p-6 sm:p-7 space-y-4 animate-pulse">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="h-5 w-20 bg-[#E8E2D8]/60 rounded" />
        <div className="h-4 w-16 bg-[#E8E2D8]/50 rounded" />
      </div>

      {/* Title */}
      <div className="space-y-2 pt-1">
        <div className="h-5 w-full bg-[#E8E2D8]/70 rounded" />
        <div className="h-5 w-3/4 bg-[#E8E2D8]/60 rounded" />
      </div>

      {/* Urgency indicator */}
      <div className="h-1 w-full bg-[#E8E2D8]/40 rounded-full" />

      {/* Description */}
      <div className="space-y-2 pt-1">
        <div className="h-3.5 w-full bg-[#E8E2D8]/50 rounded" />
        <div className="h-3.5 w-5/6 bg-[#E8E2D8]/40 rounded" />
      </div>

      {/* Opportunity tags */}
      <div className="flex items-center gap-2 pt-2">
        <div className="h-5 w-20 bg-[#E8E2D8]/50 rounded" />
        <div className="h-5 w-24 bg-[#E8E2D8]/50 rounded" />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-[#E8E2D8]/60">
        <div className="h-3.5 w-28 bg-[#E8E2D8]/50 rounded" />
        <div className="h-3.5 w-16 bg-[#E8E2D8]/40 rounded" />
      </div>
    </div>
  );
}
