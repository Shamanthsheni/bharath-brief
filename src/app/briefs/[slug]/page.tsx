import { supabase } from '@/lib/supabase';
import { Badge } from '@/components/ui/Badge';
import { BriefCard } from '@/components/BriefCard';
import { ShareButton } from '@/components/ShareButton';
import {
  formatTAM,
  formatCount,
  SECTOR_CONFIG,
  SOURCE_LABELS,
  SOURCE_ICONS,
  timeAgo,
  getUrgencyColor,
  getUrgencyBg,
  getUrgencyLabel
} from '@/lib/utils';
import type { Brief, Sector, SourceType } from '@/lib/types';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ChevronRight,
  ExternalLink,
  Calendar,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  FileText,
  Activity,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getBrief(slug: string): Promise<Brief | null> {
  const { data } = await supabase
    .from('briefs')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  return data as Brief | null;
}

async function getRelatedBriefs(sector: string, currentId: string): Promise<Brief[]> {
  const { data } = await supabase
    .from('briefs')
    .select('*')
    .eq('status', 'published')
    .eq('sector', sector)
    .neq('id', currentId)
    .order('urgency_score', { ascending: false })
    .limit(3);

  return (data as Brief[]) || [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const brief = await getBrief(slug);
  if (!brief) return { title: 'Brief Not Found' };

  return {
    title: `${brief.title} — Bharat Brief`,
    description: brief.problem_statement.substring(0, 160),
    openGraph: {
      title: `${brief.title} — Bharat Brief Intelligence`,
      description: brief.problem_statement.substring(0, 160),
      type: 'article',
    },
  };
}

export default async function BriefDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const brief = await getBrief(slug);

  if (!brief) notFound();

  const relatedBriefs = await getRelatedBriefs(brief.sector, brief.id);
  const sectorConfig = SECTOR_CONFIG[brief.sector as Sector];
  const sourceIcon = SOURCE_ICONS[brief.source_type as SourceType] || '📰';
  const sourceLabel = SOURCE_LABELS[brief.source_type as SourceType] || brief.source_type;

  const urgencyColor = getUrgencyColor(brief.urgency_score);
  const urgencyBg = getUrgencyBg(brief.urgency_score);
  const urgencyLabel = getUrgencyLabel(brief.urgency_score);

  return (
    <div className="min-h-screen bg-[#FAF8F5] pt-24 sm:pt-28 pb-20">
      <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
        {/* ── Breadcrumb Navigation ── */}
        <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs text-[#777D83] mb-6 font-mono">
          <Link href="/briefs" className="hover:text-[#31577D] transition-colors">
            Problems
          </Link>
          <ChevronRight className="h-3 w-3 text-[#777D83]/60" />
          <Link
            href={`/briefs?sector=${brief.sector}`}
            className="hover:text-[#31577D] transition-colors"
          >
            {sectorConfig?.label || brief.sector}
          </Link>
          <ChevronRight className="h-3 w-3 text-[#777D83]/60" />
          <span className="text-[#20252B] truncate max-w-[200px] sm:max-w-none">
            {brief.state}
            {brief.district ? ` · ${brief.district}` : ''}
          </span>
        </nav>

        {/* ── Problem Header: Editorial Introduction ── */}
        <header className="mb-10 pb-8 border-b border-[#E8E2D8]">
          {/* Metadata badges row with Share button */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge sector={brief.sector as Sector} size="md" />

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#E8E2D8] bg-white text-[11px] font-mono font-medium text-[#20252B]">
                <MapPin className="h-3 w-3 text-[#31577D]" />
                <span>
                  {brief.district ? `${brief.district}, ` : ''}{brief.state}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-[#E8E2D8] bg-white text-[11px] font-mono font-medium text-[#777D83] capitalize">
                <Clock className="h-3 w-3 text-[#C68B45]" />
                <span>{brief.frequency} recurrence</span>
              </span>

              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono font-medium"
                style={{ backgroundColor: urgencyBg, color: urgencyColor }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: urgencyColor }} />
                <span>Urgency {brief.urgency_score}/10 · {urgencyLabel}</span>
              </div>
            </div>

            <ShareButton title={brief.title} />
          </div>

          {/* Dominant Problem Title */}
          <h1
            className="text-3xl sm:text-4xl lg:text-[44px] font-medium leading-[1.18] tracking-tight text-[#20252B] mb-5 max-w-[1080px]"
            style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
          >
            {brief.title}
          </h1>

          {/* Discovery & Sourced Date Row */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#777D83]">
            <div className="flex items-center gap-1.5">
              <span>{sourceIcon}</span>
              <span>
                Sourced from <strong className="text-[#20252B] font-medium">{brief.source_name || sourceLabel}</strong>
              </span>
            </div>

            <span className="text-[#E8E2D8] hidden sm:inline">·</span>

            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#777D83]" />
              <span>
                Discovered {new Date(brief.source_date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
              <span className="text-[#777D83]/70">({timeAgo(brief.source_date)})</span>
            </div>

            <span className="text-[#E8E2D8] hidden sm:inline">·</span>

            <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#31577D]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#426B55]" />
              <span>Intelligence Dossier v5.0</span>
            </div>
          </div>
        </header>

        {/* ── Intelligence Overview: Horizontal Metrics Bar ── */}
        <section aria-label="Intelligence Overview" className="mb-12">
          <div className="rounded-xl border border-[#E8E2D8] bg-white p-6 sm:p-7 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-[#E8E2D8]/70">
              {/* Metric 1: Urgency */}
              <div className="pt-2 sm:pt-0 sm:pr-4">
                <div className="flex items-baseline justify-between mb-1.5">
                  <div
                    className="text-2xl sm:text-3xl font-bold font-mono tracking-tight"
                    style={{ color: urgencyColor }}
                  >
                    {brief.urgency_score}
                    <span className="text-sm font-normal text-[#777D83]">/10</span>
                  </div>
                  <span
                    className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: urgencyBg, color: urgencyColor }}
                  >
                    {urgencyLabel}
                  </span>
                </div>
                <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#777D83] font-medium mb-2">
                  Urgency Index
                </div>
                {/* Micro progress bar */}
                <div className="h-1.5 w-full rounded-full bg-[#E8E2D8]/80 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.max(10, brief.urgency_score * 10))}%`,
                      backgroundColor: urgencyColor,
                    }}
                  />
                </div>
              </div>

              {/* Metric 2: Confidence */}
              <div className="pt-4 sm:pt-0 sm:px-4">
                <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-[#31577D] mb-1.5">
                  {brief.confidence_score ? `${brief.confidence_score}` : '—'}
                  {brief.confidence_score ? <span className="text-sm font-normal text-[#777D83]">/10</span> : null}
                </div>
                <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#777D83] font-medium mb-1">
                  Confidence Score
                </div>
                <p className="text-[11px] text-[#777D83]/90">
                  Data reliability & veracity
                </p>
              </div>

              {/* Metric 3: Novelty */}
              <div className="pt-4 sm:pt-0 sm:px-4">
                <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-[#C68B45] mb-1.5">
                  {brief.novelty_score ? `${brief.novelty_score}` : '—'}
                  {brief.novelty_score ? <span className="text-sm font-normal text-[#777D83]">/10</span> : null}
                </div>
                <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#777D83] font-medium mb-1">
                  Novelty Score
                </div>
                <p className="text-[11px] text-[#777D83]/90">
                  Market whitespace signal
                </p>
              </div>

              {/* Metric 4: Signal Count */}
              <div className="pt-4 sm:pt-0 sm:px-4">
                <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-[#426B55] mb-1.5">
                  {brief.fused_source_count || brief.signal_count || 1}
                </div>
                <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#777D83] font-medium mb-1">
                  Signal Count
                </div>
                <p className="text-[11px] text-[#777D83]/90">
                  Corroborating public streams
                </p>
              </div>

              {/* Metric 5: Solution Gap */}
              <div className="pt-4 sm:pt-0 sm:pl-4 col-span-2 sm:col-span-1">
                <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-[#20252B] mb-1.5">
                  {brief.solution_gap_score ? `${brief.solution_gap_score}` : '—'}
                  {brief.solution_gap_score ? <span className="text-sm font-normal text-[#777D83]">/10</span> : null}
                </div>
                <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#777D83] font-medium mb-1">
                  Solution Gap
                </div>
                <p className="text-[11px] text-[#777D83]/90">
                  Intervention urgency & void
                </p>
              </div>
            </div>

            {/* SDG Tags bottom bar */}
            {brief.sdg_tags && brief.sdg_tags.length > 0 && (
              <div className="mt-6 pt-5 border-t border-[#E8E2D8]/70 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#777D83]">
                    Associated SDGs:
                  </span>
                  {brief.sdg_tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded text-[11px] font-mono font-medium border border-[#31577D]/20 bg-[#31577D]/5 text-[#31577D]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="text-xs text-[#777D83]">
                  Status: <span className="text-[#426B55] font-medium">Verified Problem Brief</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── Main Editorial Dossier Content ── */}
        <main className="space-y-10">
            {/* ── 01 — The Problem ── */}
            <section
              id="problem"
              className="rounded-xl border border-[#E8E2D8] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] scroll-mt-28"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#31577D] font-semibold">
                  01 — The Problem
                </span>
                <span className="w-8 h-[1px] bg-[#E8E2D8]" />
              </div>

              <h2
                className="text-xl sm:text-2xl font-semibold text-[#20252B] leading-snug mb-5"
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                Core Problem Statement
              </h2>

              <p className="text-base sm:text-lg text-[#20252B] leading-relaxed font-normal mb-8">
                {brief.problem_statement}
              </p>

              {/* Key Problem Parameters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#E8E2D8]/70">
                <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E8E2D8]/60">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#777D83] mb-1">
                    Affected Community
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#20252B] line-clamp-2">
                    {brief.affected_who}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E8E2D8]/60">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#777D83] mb-1">
                    Temporal Frequency
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#20252B] capitalize">
                    {brief.frequency} Occurrence
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E8E2D8]/60">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#777D83] mb-1">
                    Geographic Scope
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#20252B] truncate">
                    {brief.district ? `${brief.district}, ` : ''}{brief.state}
                  </div>
                </div>
              </div>
            </section>

            {/* ── 02 — Evidence & Sources ── */}
            <section
              id="evidence"
              className="rounded-xl border border-[#E8E2D8] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] scroll-mt-28"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#31577D] font-semibold">
                  02 — Evidence & Sources
                </span>
                <span className="w-8 h-[1px] bg-[#E8E2D8]" />
              </div>

              <h2
                className="text-xl sm:text-2xl font-semibold text-[#20252B] leading-snug mb-5"
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                Verification & Source Attribution
              </h2>

              {/* Primary Source Dossier Block */}
              <div className="p-5 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{sourceIcon}</span>
                      <span className="text-xs font-mono uppercase tracking-wider text-[#777D83]">
                        Primary Reporting Source
                      </span>
                    </div>
                    <div className="text-base font-semibold text-[#20252B]">
                      {brief.source_name || sourceLabel}
                    </div>
                    <div className="text-xs text-[#777D83]">
                      Reported on {new Date(brief.source_date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </div>
                  </div>

                  {brief.source_url && (
                    <a
                      href={brief.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#31577D] bg-white text-xs font-medium text-[#31577D] hover:bg-[#31577D] hover:text-white transition-all shadow-xs shrink-0"
                    >
                      <span>Read Original Document</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              {/* Corroborated / Fused Sources */}
              {brief.fused_sources && brief.fused_sources.length > 0 && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#426B55]" />
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#20252B] font-semibold">
                      Corroborated by {brief.fused_sources.length} Independent Source{brief.fused_sources.length > 1 ? 's' : ''}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {brief.fused_sources.map((fs, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-lg border border-[#E8E2D8] bg-white text-xs flex flex-col justify-between"
                      >
                        <div className="font-medium text-[#20252B] mb-1">
                          {fs.url ? (
                            <a
                              href={fs.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-[#31577D] hover:underline flex items-center justify-between gap-2"
                            >
                              <span>{fs.name || 'Corroborating Stream'}</span>
                              <ExternalLink className="h-3 w-3 text-[#777D83] shrink-0" />
                            </a>
                          ) : (
                            <span>{fs.name || 'Corroborating Stream'}</span>
                          )}
                        </div>
                        {fs.date && (
                          <div className="text-[11px] text-[#777D83] font-mono">
                            {fs.date}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Methodological Transparency Note */}
              <div className="mt-6 pt-5 border-t border-[#E8E2D8]/70 flex items-start gap-3 text-xs text-[#777D83]">
                <Activity className="h-4 w-4 text-[#31577D] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Every problem on Bharat Brief is cross-referenced with public documents, regional news publications, and government databases before publication. Sources are archived to prevent link rot and preserve empirical traceability.
                </p>
              </div>
            </section>

            {/* ── 03 — Who Is Affected ── */}
            <section
              id="affected"
              className="rounded-xl border border-[#E8E2D8] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] scroll-mt-28"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#31577D] font-semibold">
                  03 — Who Is Affected
                </span>
                <span className="w-8 h-[1px] bg-[#E8E2D8]" />
              </div>

              <h2
                className="text-xl sm:text-2xl font-semibold text-[#20252B] leading-snug mb-5"
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                Impacted Population & Demographics
              </h2>

              {/* Quantitative Callout */}
              {brief.affected_count && (
                <div className="mb-6 p-6 rounded-xl border border-[#31577D]/20 bg-[#31577D]/5">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#31577D] font-semibold mb-1">
                    Quantified Population Scale
                  </div>
                  <div className="flex flex-baseline items-baseline gap-2 mb-2">
                    <span
                      className="text-4xl sm:text-5xl font-medium tracking-tight text-[#20252B]"
                      style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
                    >
                      {formatCount(brief.affected_count)}
                    </span>
                    <span className="text-sm font-medium text-[#777D83]">
                      people or active entities directly impacted
                    </span>
                  </div>
                  {brief.affected_count_source && (
                    <div className="text-xs text-[#777D83] italic pt-2 border-t border-[#31577D]/10">
                      Basis of estimate: {brief.affected_count_source}
                    </div>
                  )}
                </div>
              )}

              {/* Qualitative Profile */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E8E2D8]/80 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#777D83] font-medium mb-1.5">
                      Target Cohort
                    </h3>
                    <p className="text-sm sm:text-base text-[#20252B] leading-relaxed font-normal">
                      {brief.affected_who}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E8E2D8]/80 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-wider text-[#777D83] font-medium mb-1.5">
                      Regional Concentration
                    </h3>
                    <p className="text-sm text-[#777D83] leading-relaxed">
                      Primary concentration in <strong className="text-[#20252B] font-medium">{brief.state}</strong>
                      {brief.district ? ` (specifically across ${brief.district} district)` : ''}. Signal density indicates potential spillover into adjacent regional zones with similar socio-economic characteristics.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── 04 — Market Opportunity ── */}
            <section
              id="market"
              className="rounded-xl border border-[#E8E2D8] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] scroll-mt-28"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#31577D] font-semibold">
                  04 — Market Opportunity
                </span>
                <span className="w-8 h-[1px] bg-[#E8E2D8]" />
              </div>

              <h2
                className="text-xl sm:text-2xl font-semibold text-[#20252B] leading-snug mb-5"
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                Commercial & Economic Context
              </h2>

              {brief.tam_value || brief.tam_formula ? (
                <div className="space-y-5">
                  {/* TAM Highlight */}
                  {brief.tam_value && (
                    <div className="p-6 rounded-xl border border-[#C68B45]/30 bg-[#C68B45]/5">
                      <div className="text-xs font-mono uppercase tracking-wider text-[#C68B45] font-semibold mb-1">
                        Total Addressable Market (TAM)
                      </div>
                      <div className="flex items-baseline gap-3 mb-2">
                        <span
                          className="text-4xl sm:text-5xl font-medium tracking-tight text-[#20252B]"
                          style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
                        >
                          {formatTAM(brief.tam_value)}
                        </span>
                        <span className="text-xs font-mono text-[#C68B45] uppercase tracking-wider">
                          Annualised Potential Demand
                        </span>
                      </div>
                      <p className="text-xs text-[#777D83]">
                        Estimated addressable spend across technology solutions, operational services, or intervention tooling.
                      </p>
                    </div>
                  )}

                  {/* TAM Formula */}
                  {brief.tam_formula && (
                    <div>
                      <h3 className="text-xs font-mono uppercase tracking-wider text-[#777D83] font-medium mb-2">
                        Economic Sizing Formula & Methodology
                      </h3>
                      <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E8E2D8] font-mono text-xs text-[#20252B] leading-relaxed overflow-x-auto">
                        <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-[#20252B]">
                          {brief.tam_formula}
                        </pre>
                      </div>
                    </div>
                  )}

                  {/* TAM Source */}
                  {brief.tam_source && (
                    <div className="text-xs text-[#777D83] pt-3 border-t border-[#E8E2D8]/70">
                      <span className="font-medium text-[#20252B]">Market sizing source: </span>
                      {brief.tam_source}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] text-xs space-y-2">
                  <div className="font-semibold text-[#20252B] flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#C68B45]" />
                    <span>Early-Stage / Unquantified Market Opportunity</span>
                  </div>
                  <p className="text-[#777D83] leading-relaxed">
                    A formal quantitative TAM model has not been published for this brief yet. Bharat Brief prioritises verified field data over speculative forecasts. Researchers and founders can use the affected population figure ({brief.affected_count ? `${formatCount(brief.affected_count)} people` : 'cited above'}) as a baseline for initial unit economic modelling.
                  </p>
                </div>
              )}
            </section>

            {/* ── 05 — Existing Solutions & Gaps ── */}
            <section
              id="solutions"
              className="rounded-xl border border-[#E8E2D8] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] scroll-mt-28"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#31577D] font-semibold">
                  05 — Existing Solutions & Gaps
                </span>
                <span className="w-8 h-[1px] bg-[#E8E2D8]" />
              </div>

              <h2
                className="text-xl sm:text-2xl font-semibold text-[#20252B] leading-snug mb-5"
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                Landscape Analysis & Structural Gaps
              </h2>

              <div className="space-y-5">
                <div className={`grid gap-5 ${brief.existing_attempts && brief.why_existing_fail ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                  {/* Existing Attempts */}
                  {brief.existing_attempts && (
                    <div className="p-5 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#31577D] font-semibold mb-2">
                          <FileText className="h-3.5 w-3.5" />
                          <span>Current Approaches & Interventions</span>
                        </div>
                        <p className="text-sm sm:text-base text-[#20252B] leading-relaxed font-normal">
                          {brief.existing_attempts}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Why They Fail */}
                  {brief.why_existing_fail && (
                    <div className="p-5 rounded-xl border border-[#E8E2D8] bg-white flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#B91C1C] font-semibold mb-2">
                          <AlertCircle className="h-3.5 w-3.5" />
                          <span>Why Existing Solutions Fall Short</span>
                        </div>
                        <p className="text-sm sm:text-base text-[#20252B] leading-relaxed font-normal">
                          {brief.why_existing_fail}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Solution Gap Score Callout */}
                {brief.solution_gap_score && (
                  <div className="p-4 rounded-lg bg-[#31577D]/5 border border-[#31577D]/20 flex items-center justify-between text-xs">
                    <span className="text-[#31577D] font-medium">
                      Solution Gap Index: <strong className="font-mono font-bold">{brief.solution_gap_score}/10</strong>
                    </span>
                    <span className="text-[#777D83]">
                      Significant whitespace for grassroots technology and process innovation
                    </span>
                  </div>
                )}
              </div>
            </section>

            {/* ── 06 — Validation Steps ── */}
            <section
              id="validation"
              className="rounded-xl border border-[#E8E2D8] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] scroll-mt-28"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#31577D] font-semibold">
                  06 — Validation Steps
                </span>
                <span className="w-8 h-[1px] bg-[#E8E2D8]" />
              </div>

              <h2
                className="text-xl sm:text-2xl font-semibold text-[#20252B] leading-snug mb-5"
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                Founder & Researcher Action Plan
              </h2>

              {/* Validation Steps Checklist */}
              {brief.validation_steps && brief.validation_steps.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-[#777D83] font-semibold mb-4">
                    Recommended Validation Roadmap (This Week)
                  </h3>
                  <div className="space-y-3">
                    {brief.validation_steps.map((step, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-4 p-4 rounded-xl border border-[#E8E2D8] bg-[#FAF8F5] hover:border-[#31577D]/40 transition-colors"
                      >
                        <span className="shrink-0 w-7 h-7 rounded-full bg-[#31577D] text-white flex items-center justify-center font-mono text-xs font-semibold">
                          0{idx + 1}
                        </span>
                        <p className="text-sm text-[#20252B] leading-relaxed pt-0.5 font-normal">
                          {step}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Who To Talk To Stakeholder Roster */}
              {brief.who_to_talk_to && brief.who_to_talk_to.length > 0 && (
                <div>
                  <h3 className="text-xs font-mono uppercase tracking-wider text-[#777D83] font-semibold mb-4">
                    Key Stakeholders to Interview
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {brief.who_to_talk_to.map((person, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-lg border border-[#E8E2D8] bg-white flex items-center gap-3"
                      >
                        <div className="w-7 h-7 rounded-full bg-[#31577D]/10 flex items-center justify-center text-[#31577D] shrink-0">
                          <MessageSquare className="h-3.5 w-3.5" />
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-[#20252B]">
                          {person}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </main>

        {/* ── Related Problem Briefs Section ── */}
        {relatedBriefs.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[#E8E2D8]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-mono uppercase tracking-[0.16em] text-[#31577D] font-semibold mb-1 block">
                  Further Exploration
                </span>
                <h2
                  className="text-2xl sm:text-3xl font-semibold text-[#20252B] tracking-tight"
                  style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
                >
                  Related Problems in {sectorConfig?.label || brief.sector}
                </h2>
                <p className="text-sm text-[#777D83] mt-1">
                  Investigate adjacent challenges across India&apos;s problem landscape.
                </p>
              </div>

              <Link
                href={`/briefs?sector=${brief.sector}`}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-[#31577D] hover:underline shrink-0"
              >
                <span>View all in {sectorConfig?.label || brief.sector}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedBriefs.map((b) => (
                <BriefCard key={b.id} brief={b} viewMode="grid" />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
