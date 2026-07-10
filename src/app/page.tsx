import { supabase } from '@/lib/supabase';
import { HeroSection } from '@/components/HeroSection';
import { BriefCard } from '@/components/BriefCard';
import { StatsBar } from '@/components/StatsBar';
import { SECTOR_CONFIG } from '@/lib/utils';
import { SECTORS } from '@/lib/types';
import type { Brief, BriefStatsResponse } from '@/lib/types';
import Link from 'next/link';
import { ArrowRight, Code2, Database, Sparkles } from 'lucide-react';

export const revalidate = 3600;

async function getStats(): Promise<BriefStatsResponse> {
  try {
    const { count: total } = await supabase
      .from('briefs')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published');

    const { data: allBriefs } = await supabase
      .from('briefs')
      .select('sector, state, source_type, published_at')
      .eq('status', 'published');

    const by_sector: Record<string, number> = {};
    const by_state: Record<string, number> = {};
    const by_source: Record<string, number> = {};
    let last_updated: string | null = null;

    (allBriefs || []).forEach((b) => {
      by_sector[b.sector] = (by_sector[b.sector] || 0) + 1;
      by_state[b.state] = (by_state[b.state] || 0) + 1;
      by_source[b.source_type] = (by_source[b.source_type] || 0) + 1;
      if (!last_updated || (b.published_at && b.published_at > last_updated)) {
        last_updated = b.published_at;
      }
    });

    return { total: total || 0, by_sector, by_state, by_source, last_updated };
  } catch {
    return { total: 0, by_sector: {}, by_state: {}, by_source: {}, last_updated: null };
  }
}

async function getTopBriefs(): Promise<Brief[]> {
  const { data } = await supabase
    .from('briefs')
    .select('*')
    .eq('status', 'published')
    .order('urgency_score', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(3);

  return (data as Brief[]) || [];
}

export default async function HomePage() {
  let stats: BriefStatsResponse = { total: 0, by_sector: {}, by_state: {}, by_source: {}, last_updated: null };
  let topBriefs: Brief[] = [];

  try {
    [stats, topBriefs] = await Promise.all([getStats(), getTopBriefs()]);
  } catch {
    // Use defaults on error
  }

  const stateCount = Object.keys(stats.by_state).length;

  return (
    <div>
      {/* Hero */}
      <HeroSection
        totalBriefs={stats.total}
        totalStates={stateCount}
        lastUpdated={stats.last_updated}
      />

      <StatsBar />

      {/* Today's Top Problems */}
      {topBriefs.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span
                className="text-[11px] font-semibold uppercase tracking-[0.1em] mb-2 block"
                style={{ color: 'var(--brand)' }}
              >
                Today&apos;s Signals
              </span>
              <h2
                className="text-2xl sm:text-3xl font-bold"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
              >
                Top Problems
              </h2>
            </div>
            <Link
              href="/briefs"
              className="hidden sm:flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {topBriefs.map((brief) => (
              <BriefCard key={brief.id} brief={brief} />
            ))}
          </div>
        </section>
      )}

      {/* Browse by Sector */}
      <section className="bg-surface-2 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2
              className="text-2xl sm:text-3xl font-bold mb-3"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
            >
              Browse by Sector
            </h2>
            <p className="text-ink-500 text-sm">10 sectors covering India&apos;s most pressing challenges</p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {SECTORS.map((sector) => {
              const config = SECTOR_CONFIG[sector];
              const count = (stats.by_sector as Record<string, number>)[sector] || 0;
              return (
                <Link
                  key={sector}
                  href={`/briefs?sector=${sector}`}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-border bg-surface hover:shadow-md transition-all duration-200 group"
                >
                  <span className="text-lg">{config.emoji}</span>
                  <span className="text-sm font-medium text-ink-700 group-hover:text-ink-900">{config.label}</span>
                  {count > 0 && (
                    <span
                      className="text-xs font-bold px-1.5 py-0.5 rounded-full"
                      style={{ backgroundColor: config.bg, color: config.color }}
                    >
                      {count}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Band */}
      <section className="stat-band py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-accent" />
                <span className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  25-30
                </span>
              </div>
              <p className="text-sm text-white/70">Problems discovered daily</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Database className="h-5 w-5 text-accent" />
                <span className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  5+
                </span>
              </div>
              <p className="text-sm text-white/70">Free sources, zero cost</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <Code2 className="h-5 w-5 text-accent" />
                <span className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  Open
                </span>
              </div>
              <p className="text-sm text-white/70">REST API for institutions</p>
            </div>
          </div>
        </div>
      </section>

      {/* API CTA */}
      <section className="pt-16 pb-8">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2
            className="text-2xl sm:text-3xl font-bold mb-4"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
          >
            Built for Researchers, Incubators, and Governments
          </h2>
          <p className="text-ink-500 mb-8 max-w-xl mx-auto">
            Access India&apos;s most comprehensive problem database via our free REST API.
            Filter by sector, state, urgency, and market size.
          </p>
          <Link
            href="/api-docs"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white font-semibold transition-all"
            style={{ background: 'linear-gradient(135deg, var(--brand) 0%, var(--accent) 100%)' }}
          >
            Request API Key
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
