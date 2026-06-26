import { BriefCard } from '@/components/BriefCard';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import type { Brief } from '@/lib/types';

interface BriefGridProps {
  briefs: Brief[];
  loading?: boolean;
  skeletonCount?: number;
}

export function BriefGrid({ briefs, loading = false, skeletonCount = 12 }: BriefGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (briefs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h3
          className="text-xl font-bold mb-2"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
        >
          No problems found
        </h3>
        <p className="text-sm text-ink-500 max-w-md">
          Try adjusting your filters or search query. New problems are discovered daily
          from across India.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {briefs.map((brief) => (
        <BriefCard key={brief.id} brief={brief} />
      ))}
    </div>
  );
}
