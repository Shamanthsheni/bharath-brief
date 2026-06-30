import { supabase } from '@/lib/supabase';
import { Badge } from '@/components/ui/Badge';
import { UrgencyMeter } from '@/components/ui/UrgencyMeter';
import { BriefCard } from '@/components/BriefCard';
import { formatTAM, formatCount, SECTOR_CONFIG, SOURCE_LABELS, SOURCE_ICONS } from '@/lib/utils';
import type { Brief, Sector, SourceType } from '@/lib/types';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, ExternalLink, Share2, Calendar, MapPin } from 'lucide-react';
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
    title: brief.title,
    description: brief.problem_statement.substring(0, 160),
    openGraph: {
      title: brief.title,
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

  return (
    <div className="mx-auto max-w-[760px] px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-ink-500 mb-6">
        <Link href="/briefs" className="hover:text-brand transition-colors">Problems</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/briefs?sector=${brief.sector}`} className="hover:text-brand transition-colors">
          {sectorConfig?.label || brief.sector}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink-900">{brief.state}</span>
      </nav>

      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Badge sector={brief.sector as Sector} size="md" />
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ink-100 text-xs font-medium text-ink-700">
            <MapPin className="h-3 w-3" />
            {brief.state}
          </span>
          {brief.district && (
            <span className="px-2 py-0.5 rounded-full bg-ink-100 text-xs font-medium text-ink-700">
              {brief.district}
            </span>
          )}
        </div>

        <h1
          className="text-3xl sm:text-4xl font-extrabold leading-tight mb-4 line-clamp-3"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
        >
          {brief.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-ink-500 mb-6">
          <span className="flex items-center gap-1">
            {sourceIcon} Discovered from {sourceLabel}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {new Date(brief.source_date).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}
          </span>
        </div>

        <UrgencyMeter score={brief.urgency_score} showLabel className="mb-4" />

        {/* v5 Intelligence Scores */}
        <div className="grid grid-cols-5 gap-2 p-3 rounded-lg bg-surface-2 mb-4">
          {[
            { label: 'Urgency', val: brief.urgency_score, color: 'var(--urgency-high)' },
            { label: 'Confidence', val: brief.confidence_score, color: 'var(--brand)' },
            { label: 'Novelty', val: brief.novelty_score, color: 'var(--accent)' },
            { label: 'Signals', val: brief.fused_source_count ?? brief.signal_count, color: 'var(--agri)' },
            { label: 'Solution Gap', val: brief.solution_gap_score, color: 'var(--finance)' },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-lg font-bold" style={{ color: s.color }}>{s.val ?? '—'}</div>
              <div className="text-[10px] text-ink-400 uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {brief.sdg_tags && brief.sdg_tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {brief.sdg_tags.map((tag) => (
              <span key={tag} className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-light text-brand">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Content Sections */}
      <div className="space-y-6">
        {/* Section 1: The Problem */}
        <section className="section-problem rounded-xl border border-border bg-surface p-6">
          <h2 className="text-lg font-bold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--health)' }}>
            The Problem
          </h2>
          <p className="text-ink-700 leading-relaxed mb-4">{brief.problem_statement}</p>
          <div className="flex flex-wrap gap-4 text-sm">
            <div>
              <span className="text-ink-500">Affects: </span>
              <strong className="text-ink-900">{brief.affected_who}</strong>
            </div>
            <div>
              <span className="text-ink-500">Frequency: </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-accent-light text-accent capitalize">
                {brief.frequency}
              </span>
            </div>
          </div>
        </section>

        {/* Section 2: Who Is Affected */}
        <section className="section-affected rounded-xl border border-border bg-surface p-6">
          <h2 className="text-lg font-bold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--brand)' }}>
            Who Is Affected
          </h2>
          {brief.affected_count && (
            <div className="mb-3">
              <span
                className="text-4xl font-bold"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
              >
                {formatCount(brief.affected_count)}
              </span>
              <span className="text-lg text-ink-500 ml-2">people</span>
            </div>
          )}
          {brief.affected_count_source && (
            <p className="text-sm text-ink-500 italic">{brief.affected_count_source}</p>
          )}
        </section>

        {/* Section 3: Market Size — only if TAM data exists (v5: TAM is optional) */}
        {(brief.tam_formula || brief.tam_value) && (
          <section className="section-market rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-bold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--finance)' }}>
              Market Size
            </h2>
            <div className="p-4 rounded-lg bg-finance-bg">
              {brief.tam_formula && (
                <pre
                  className="whitespace-pre-wrap text-sm leading-relaxed"
                  style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-900)' }}
                >
                  {brief.tam_formula}
                </pre>
              )}
              {brief.tam_value && (
                <div className={brief.tam_formula ? 'mt-3 pt-3 border-t border-finance/20' : ''}>
                  <span className="text-2xl font-bold" style={{ fontFamily: 'var(--font-mono)', color: 'var(--finance)' }}>
                    = {formatTAM(brief.tam_value)} TAM
                  </span>
                </div>
              )}
            </div>
            {brief.tam_source && (
              <p className="text-xs text-ink-500 mt-3">Source: {brief.tam_source}</p>
            )}
          </section>
        )}

        {/* Section 4: Why Existing Solutions Fail */}
        {(brief.existing_attempts || brief.why_existing_fail) && (
          <section className="section-existing rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-bold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--infra)' }}>
              Why Existing Solutions Fail
            </h2>
            {brief.existing_attempts && (
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-ink-500 mb-1">Existing Attempts</h3>
                <p className="text-ink-700 leading-relaxed">{brief.existing_attempts}</p>
              </div>
            )}
            {brief.why_existing_fail && (
              <div>
                <h3 className="text-sm font-semibold text-ink-500 mb-1">Why They Fail</h3>
                <p className="text-ink-700 leading-relaxed">{brief.why_existing_fail}</p>
              </div>
            )}
          </section>
        )}

        {/* Section 5: Validate This Week */}
        {brief.validation_steps && brief.validation_steps.length > 0 && (
          <section className="section-validate rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-bold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--agri)' }}>
              Validate This Week
            </h2>
            <ol className="space-y-3">
              {brief.validation_steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span
                    className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: 'var(--agri)' }}
                  >
                    {i + 1}
                  </span>
                  <p className="text-sm text-ink-700 leading-relaxed pt-0.5">{step}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Section 6: Who To Talk To */}
        {brief.who_to_talk_to && brief.who_to_talk_to.length > 0 && (
          <section className="section-talk rounded-xl border border-border bg-surface p-6">
            <h2 className="text-lg font-bold mb-3" style={{ fontFamily: 'var(--font-display)', color: 'var(--education)' }}>
              Who To Talk To
            </h2>
            <ul className="space-y-2">
              {brief.who_to_talk_to.map((person, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-ink-700">
                  <span className="text-education mt-0.5">•</span>
                  <span>{person}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Source attribution */}
      <div className="mt-8 p-4 rounded-xl bg-surface-2 border border-border">
        <div className="flex items-center justify-between">
          <div className="text-sm">
            <span className="text-ink-500">Source: </span>
            <span className="font-medium text-ink-900">{brief.source_name || sourceLabel}</span>
            <span className="text-ink-400"> · </span>
            <span className="text-ink-500">
              {new Date(brief.source_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
          {brief.source_url && (
            <a
              href={brief.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm font-medium text-brand hover:underline"
            >
              View source <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {/* Fused sources — v5 corroboration */}
        {brief.fused_sources && brief.fused_sources.length > 0 && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs font-semibold text-ink-500 mb-1.5">
              Corroborated by {brief.fused_sources.length} additional source{brief.fused_sources.length > 1 ? 's' : ''}:
            </p>
            <ul className="space-y-1">
              {brief.fused_sources.map((fs, i) => (
                <li key={i} className="text-xs text-ink-500">
                  {fs.url ? (
                    <a href={fs.url} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                      {fs.name || 'Source'}
                    </a>
                  ) : (
                    <span>{fs.name || 'Unknown source'}</span>
                  )}
                  {fs.date && <span className="text-ink-400"> · {fs.date}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Related Briefs */}
      {relatedBriefs.length > 0 && (
        <section className="mt-12 pt-8 border-t border-border">
          <h2
            className="text-xl font-bold mb-6"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
          >
            Related Problems
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedBriefs.map((b) => (
              <BriefCard key={b.id} brief={b} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
