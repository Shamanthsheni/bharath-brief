'use client';

import { BriefCard } from '@/components/BriefCard';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import { EmptySearchState } from '@/components/ui/ErrorStates';
import type { Brief } from '@/lib/types';

interface BriefGridProps {
  briefs: Brief[];
  loading?: boolean;
  skeletonCount?: number;
  viewMode?: 'grid' | 'list';
  onClearFilters?: () => void;
}

export function BriefGrid({
  briefs,
  loading = false,
  skeletonCount = 9,
  viewMode = 'grid',
  onClearFilters,
}: BriefGridProps) {
  if (loading) {
    return (
      <div
        className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'space-y-4'
        }
      >
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (briefs.length === 0) {
    return <EmptySearchState onClearFilters={onClearFilters} />;
  }

  return (
    <div
      className={
        viewMode === 'grid'
          ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch'
          : 'space-y-4'
      }
    >
      {briefs.map((brief) => (
        <BriefCard key={brief.id} brief={brief} viewMode={viewMode} />
      ))}
    </div>
  );
}
