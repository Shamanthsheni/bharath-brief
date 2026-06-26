'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { UrgencyMeter } from '@/components/ui/UrgencyMeter';
import { formatTAM, formatCount, timeAgo, SECTOR_CONFIG, SOURCE_ICONS } from '@/lib/utils';
import type { Brief, Sector, SourceType } from '@/lib/types';
import { Flame, ArrowRight } from 'lucide-react';

interface BriefCardProps {
  brief: Brief;
}

export function BriefCard({ brief }: BriefCardProps) {
  const sectorConfig = SECTOR_CONFIG[brief.sector as Sector];
  const sourceIcon = SOURCE_ICONS[brief.source_type as SourceType] || '📰';

  return (
    <Link href={`/briefs/${brief.slug}`} className="block group">
      <article
        className="brief-card rounded-xl border border-border bg-surface p-5 h-full flex flex-col"
        style={{
          '--sector-color': sectorConfig?.color || 'var(--brand)',
        } as React.CSSProperties}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.borderLeftColor = sectorConfig?.color || 'var(--brand)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.borderLeftColor = 'transparent';
        }}
      >
        {/* Header: Badge + State + Urgency */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <Badge sector={brief.sector as Sector} size="sm" />
            <span className="text-xs text-ink-500 truncate">
              {brief.state}{brief.district ? ` · ${brief.district}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Flame
              className="h-3.5 w-3.5"
              style={{ color: brief.urgency_score >= 8 ? 'var(--urgency-high)' : brief.urgency_score >= 5 ? 'var(--urgency-mid)' : 'var(--urgency-low)' }}
            />
            <span
              className="text-xs font-bold"
              style={{ color: brief.urgency_score >= 8 ? 'var(--urgency-high)' : brief.urgency_score >= 5 ? 'var(--urgency-mid)' : 'var(--urgency-low)' }}
            >
              {brief.urgency_score}/10
            </span>
          </div>
        </div>

        {/* Title */}
        <h3
          className="text-lg font-bold leading-snug line-clamp-2 mb-2 group-hover:text-brand transition-colors"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
        >
          {brief.title}
        </h3>

        {/* Urgency Meter — THE SIGNATURE ELEMENT */}
        <UrgencyMeter score={brief.urgency_score} className="mb-3" />

        {/* Problem snippet */}
        <p className="text-sm text-ink-500 line-clamp-2 mb-4 flex-1">
          {brief.problem_statement}
        </p>

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs font-semibold text-ink-700 mb-3">
          {brief.tam_value && (
            <span className="bg-finance-bg text-finance px-2 py-0.5 rounded-md">
              {formatTAM(brief.tam_value)} TAM
            </span>
          )}
          {brief.affected_count && (
            <span className="bg-accent-light text-accent px-2 py-0.5 rounded-md">
              {formatCount(brief.affected_count)} affected
            </span>
          )}
        </div>

        {/* Footer: Source + Date + Arrow */}
        <div className="flex items-center justify-between pt-3 border-t border-border text-xs text-ink-400">
          <span className="flex items-center gap-1">
            <span>{sourceIcon}</span>
            <span>{brief.source_name || brief.source_type}</span>
            {brief.published_at && (
              <>
                <span>·</span>
                <span>{timeAgo(brief.published_at)}</span>
              </>
            )}
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-ink-300 group-hover:text-brand group-hover:translate-x-0.5 transition-all" />
        </div>
      </article>
    </Link>
  );
}
