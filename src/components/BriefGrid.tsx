'use client';

import { BriefCard } from '@/components/BriefCard';
import { SkeletonCard } from '@/components/ui/SkeletonCard';
import type { Brief } from '@/lib/types';
import { SearchX, RotateCcw } from 'lucide-react';
import Link from 'next/link';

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
    return (
      <div className="rounded-2xl border border-dashed border-[#E8E2D8] bg-white/70 py-20 px-6 text-center max-w-2xl mx-auto my-8">
        <div className="w-12 h-12 rounded-full bg-[#31577D]/8 text-[#31577D] flex items-center justify-center mx-auto mb-4">
          <SearchX className="h-6 w-6" />
        </div>
        <h3
          className="text-xl sm:text-2xl font-light text-[#20252B] tracking-tight mb-2"
          style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
        >
          No matching problems found.
        </h3>
        <p className="text-sm text-[#777D83] max-w-md mx-auto leading-relaxed mb-6 font-normal">
          Try adjusting your sector, location, or urgency filters to explore other verified signals.
        </p>
        {onClearFilters ? (
          <button
            onClick={onClearFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#20252B] text-[#F5F0E7] hover:bg-[#31577D] transition-colors shadow-sm"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear all filters
          </button>
        ) : (
          <Link
            href="/briefs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#20252B] text-[#F5F0E7] hover:bg-[#31577D] transition-colors shadow-sm"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset all filters
          </Link>
        )}
      </div>
    );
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
