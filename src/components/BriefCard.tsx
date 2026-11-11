'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { UrgencyMeter } from '@/components/ui/UrgencyMeter';
import { formatTAM, formatCount, timeAgo, getUrgencyColor, getUrgencyBg } from '@/lib/utils';
import type { Brief, Sector } from '@/lib/types';
import { ArrowRight, Users, TrendingUp } from 'lucide-react';

interface BriefCardProps {
  brief: Brief;
  viewMode?: 'grid' | 'list';
}

export function BriefCard({ brief, viewMode = 'grid' }: BriefCardProps) {
  const urgencyColor = getUrgencyColor(brief.urgency_score);
  const urgencyBg = getUrgencyBg(brief.urgency_score);

  if (viewMode === 'list') {
    return (
      <Link href={`/briefs/${brief.slug}`} className="block group">
        <article className="rounded-xl border border-[#E8E2D8] bg-white p-6 sm:p-7 hover:border-[#31577D]/50 hover:shadow-[0_8px_24px_-4px_rgba(49,87,125,0.08)] transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1 min-w-0">
            {/* Metadata row */}
            <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
              <Badge sector={brief.sector as Sector} size="sm" />
              <span className="text-xs text-[#777D83] font-normal">
                {brief.state}
                {brief.district ? ` · ${brief.district}` : ''}
              </span>
              <span className="text-[#E8E2D8]">·</span>
              <div
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-medium"
                style={{ backgroundColor: urgencyBg, color: urgencyColor }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: urgencyColor }} />
                <span>Urgency {brief.urgency_score}/10</span>
              </div>
            </div>

            {/* Title */}
            <h3
              className="text-lg sm:text-[19px] font-semibold text-[#20252B] group-hover:text-[#31577D] transition-colors leading-snug tracking-tight mb-2 line-clamp-2"
              style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
            >
              {brief.title}
            </h3>

            {/* Description */}
            <p className="text-sm text-[#777D83] line-clamp-2 leading-relaxed font-normal">
              {brief.problem_statement}
            </p>
          </div>

          {/* Right column: metrics + arrow */}
          <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-4 shrink-0 md:min-w-[180px] md:pl-6 md:border-l md:border-[#E8E2D8]/70">
            <div className="flex flex-wrap md:flex-col gap-2 md:items-end">
              {brief.tam_value && (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-1 rounded bg-[#C68B45]/10 text-[#C68B45]">
                  <TrendingUp className="h-3 w-3" />
                  <span>{formatTAM(brief.tam_value)} TAM</span>
                </span>
              )}
              {brief.affected_count && (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium px-2.5 py-1 rounded bg-[#31577D]/8 text-[#31577D]">
                  <Users className="h-3 w-3" />
                  <span>{formatCount(brief.affected_count)} affected</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#777D83] group-hover:text-[#31577D] transition-colors">
              <span>Read dossier</span>
              <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link href={`/briefs/${brief.slug}`} className="block group h-full">
      <article className="rounded-xl border border-[#E8E2D8] bg-white p-6 sm:p-7 h-full flex flex-col justify-between hover:border-[#31577D]/50 hover:-translate-y-1 hover:shadow-[0_12px_28px_-6px_rgba(49,87,125,0.08)] transition-all duration-300">
        <div>
          {/* Top Metadata Row: Sector + State + Urgency Score */}
          <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E8E2D8]/60">
            <div className="flex items-center gap-2 min-w-0">
              <Badge sector={brief.sector as Sector} size="sm" />
              <span className="text-xs text-[#777D83] truncate font-normal">
                {brief.state}
                {brief.district ? ` · ${brief.district}` : ''}
              </span>
            </div>

            <div
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-medium shrink-0"
              style={{ backgroundColor: urgencyBg, color: urgencyColor }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: urgencyColor }} />
              <span>{brief.urgency_score}/10</span>
            </div>
          </div>

          {/* Problem Title */}
          <h3
            className="text-[18px] sm:text-[19px] font-semibold text-[#20252B] group-hover:text-[#31577D] transition-colors leading-snug tracking-tight mb-3 line-clamp-3"
            style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
          >
            {brief.title}
          </h3>

          {/* Refined Urgency Indicator */}
          <div className="mb-4">
            <UrgencyMeter score={brief.urgency_score} />
          </div>

          {/* Problem Snippet */}
          <p className="text-sm text-[#777D83] line-clamp-3 leading-relaxed mb-5 font-normal">
            {brief.problem_statement}
          </p>

          {/* Opportunity Information (Only when available) */}
          {(brief.tam_value || brief.affected_count) && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {brief.tam_value && (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold px-2.5 py-1 rounded bg-[#C68B45]/10 text-[#C68B45]">
                  <TrendingUp className="h-3 w-3" />
                  <span>{formatTAM(brief.tam_value)} TAM</span>
                </span>
              )}
              {brief.affected_count && (
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium px-2.5 py-1 rounded bg-[#31577D]/8 text-[#31577D]">
                  <Users className="h-3 w-3" />
                  <span>{formatCount(brief.affected_count)} affected</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer: Source + Date + Directional Arrow */}
        <div className="pt-3.5 border-t border-[#E8E2D8] flex items-center justify-between text-xs text-[#777D83]">
          <span className="truncate max-w-[200px]">
            {brief.source_name || brief.source_type}
            {brief.published_at && (
              <>
                <span className="mx-1.5 opacity-40">·</span>
                <span>{timeAgo(brief.published_at)}</span>
              </>
            )}
          </span>

          <ArrowRight className="h-3.5 w-3.5 text-[#777D83] group-hover:text-[#31577D] group-hover:translate-x-1 transition-all shrink-0 ml-2" />
        </div>
      </article>
    </Link>
  );
}
