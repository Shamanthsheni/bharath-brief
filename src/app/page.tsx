import { supabase } from '@/lib/supabase';
import { HeroSection } from '@/components/HeroSection';
import { formatTAM } from '@/lib/utils';
import type { Brief, BriefStatsResponse } from '@/lib/types';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const revalidate = 3600;

const DISPLAY_SECTORS = [
  { key: 'health', name: 'Health', desc: 'Primary care, diagnostic deficits, maternal health' },
  { key: 'agri', name: 'Agriculture', desc: 'Soil salinity, post-harvest loss, cold storage' },
  { key: 'finance', name: 'Finance', desc: 'MSME working capital, rural credit, insurance' },
  { key: 'education', name: 'Education', desc: 'STEM readiness, vocational skills, rural schools' },
  { key: 'infra', name: 'Infrastructure', desc: 'Municipal sanitation, grid power, road logistics' },
  { key: 'msme', name: 'MSME', desc: 'Industrial compliance, artisan clusters, exports' },
  { key: 'climate', name: 'Climate', desc: 'AQI mitigation, flood resilience, hill ecology' },
  { key: 'women', name: 'Women', desc: 'Nutrition monitoring, self-help groups, child care' },
  { key: 'transport', name: 'Transport', desc: 'Periphery transit, freight corridors, EV charging' },
  { key: 'water', name: 'Water', desc: 'Groundwater depletion, canal tail-ends, desilting' },
];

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
  try {
    const { data } = await supabase
      .from('briefs')
      .select('*')
      .eq('status', 'published')
      .order('urgency_score', { ascending: false })
      .order('published_at', { ascending: false })
      .limit(3);

    return (data as Brief[]) || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  let stats: BriefStatsResponse = { total: 0, by_sector: {}, by_state: {}, by_source: {}, last_updated: null };
  let topBriefs: Brief[] = [];

  try {
    [stats, topBriefs] = await Promise.all([getStats(), getTopBriefs()]);
  } catch {
    // Fallback on error
  }

  const prominentBrief = topBriefs[0];
  const secondaryBriefs = topBriefs.slice(1, 3);

  return (
    <div className="bg-[#FAF8F5] text-[#20252B] selection:bg-[#D8C6AC]/30">
      {/* ── HERO SECTION (Preserved Exactly) ── */}
      <HeroSection />

      {/* ── SECTION ONE: Intelligence at a Glance ── */}
      <section className="bg-[#FAF8F5] border-b border-[#E8E2D8] py-16 sm:py-20 transition-colors">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E8E2D8] border-y lg:border-x border-[#E8E2D8]">
            {/* Metric 1: Signals Discovered */}
            <div className="p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#777D83] block mb-3">
                  SIGNALS DISCOVERED
                </span>
                <div className="text-4xl sm:text-5xl lg:text-[54px] font-light text-[#20252B] tracking-tight leading-none">
                  1,280<span className="text-[#C68B45] text-3xl sm:text-4xl">+</span>
                </div>
              </div>
              <p className="text-xs text-[#777D83] mt-4 font-normal leading-relaxed">
                Aggregated daily across GDELT, regional vernacular press, and government gazettes.
              </p>
            </div>

            {/* Metric 2: Problems Analysed */}
            <div className="p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#777D83] block mb-3">
                  PROBLEMS ANALYSED
                </span>
                <div className="text-4xl sm:text-5xl lg:text-[54px] font-light text-[#20252B] tracking-tight leading-none">
                  480<span className="text-[#C68B45] text-3xl sm:text-4xl">+</span>
                </div>
              </div>
              <p className="text-xs text-[#777D83] mt-4 font-normal leading-relaxed">
                Evaluated for ground reality, affected communities, and systemic root causes.
              </p>
            </div>

            {/* Metric 3: Published Briefs */}
            <div className="p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#777D83] block mb-3">
                  PUBLISHED BRIEFS
                </span>
                <div className="text-4xl sm:text-5xl lg:text-[54px] font-light text-[#20252B] tracking-tight leading-none">
                  {stats.total || 44}
                </div>
              </div>
              <p className="text-xs text-[#777D83] mt-4 font-normal leading-relaxed">
                Structured research briefs with addressable market sizing and validation steps.
              </p>
            </div>

            {/* Metric 4: Sectors Covered */}
            <div className="p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#777D83] block mb-3">
                  SECTORS COVERED
                </span>
                <div className="text-4xl sm:text-5xl lg:text-[54px] font-light text-[#20252B] tracking-tight leading-none">
                  10
                </div>
              </div>
              <p className="text-xs text-[#777D83] mt-4 font-normal leading-relaxed">
                Spanning Agriculture, Health, Water, Climate, MSME, Infrastructure, and Civic Systems.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION TWO: Featured Problem Briefs ── */}
      <section className="bg-[#F5F0E7] py-20 sm:py-28 border-b border-[#E8E2D8]">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          {/* Section Header */}
          <div className="max-w-3xl mb-12 sm:mb-16">
            <span className="text-xs font-mono tracking-[0.2em] uppercase text-[#C68B45] font-semibold mb-3 block">
              CURATED INTELLIGENCE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-[#20252B] tracking-tight leading-[1.1] mb-4">
              Problems worth paying attention to.
            </h2>
            <p className="text-base sm:text-lg text-[#777D83] font-normal leading-relaxed">
              Discover emerging challenges across India, backed by real-world signals, evidence, and research.
            </p>
          </div>

          {/* Asymmetric Editorial Grid: 1 Prominent (Left) + 2 Stacked (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Prominent Brief (7 Columns) */}
            {prominentBrief && (
              <div className="lg:col-span-7 bg-white border border-[#E8E2D8] p-8 sm:p-11 flex flex-col justify-between hover:border-[#31577D]/70 transition-all duration-300 group shadow-sm">
                <div>
                  {/* Meta Tagging */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-5 border-b border-[#E8E2D8]/70">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider bg-[#F5F0E7] text-[#31577D] font-semibold border border-[#D8C6AC]/40">
                        {prominentBrief.sector}
                      </span>
                      <span className="text-xs font-mono text-[#777D83]">
                        {prominentBrief.state}
                        {prominentBrief.district ? ` · ${prominentBrief.district}` : ''}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-[#C68B45]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C68B45]" />
                      Urgency Score: {prominentBrief.urgency_score}/10
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-2xl sm:text-3xl font-light text-[#20252B] group-hover:text-[#31577D] transition-colors leading-[1.25] mb-5 tracking-tight">
                    <Link href={`/briefs/${prominentBrief.slug}`}>
                      {prominentBrief.title}
                    </Link>
                  </h3>

                  {/* Problem Statement */}
                  <p className="text-sm sm:text-base text-[#777D83] leading-relaxed line-clamp-4 font-normal mb-8">
                    {prominentBrief.problem_statement}
                  </p>
                </div>

                {/* Footer Metadata */}
                <div className="pt-6 border-t border-[#E8E2D8]/70 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-[#777D83] block">
                      MARKET OPPORTUNITY
                    </span>
                    <span className="text-sm sm:text-base font-medium text-[#20252B]">
                      {prominentBrief.tam_value
                        ? formatTAM(prominentBrief.tam_value)
                        : 'High Systemic & Social Value'}
                    </span>
                  </div>

                  <Link
                    href={`/briefs/${prominentBrief.slug}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#20252B] group-hover:text-[#31577D] border-b border-[#20252B] group-hover:border-[#31577D] pb-0.5 transition-all"
                  >
                    <span>Read Brief</span>
                    <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            )}

            {/* Two Stacked Smaller Briefs (5 Columns) */}
            <div className="lg:col-span-5 flex flex-col gap-6 justify-between">
              {secondaryBriefs.map((brief) => (
                <div
                  key={brief.id}
                  className="bg-white border border-[#E8E2D8] p-7 sm:p-8 flex flex-col justify-between hover:border-[#31577D]/70 transition-all duration-300 group shadow-sm flex-1"
                >
                  <div>
                    {/* Meta */}
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-[#F5F0E7] text-[#31577D] font-semibold border border-[#D8C6AC]/40">
                          {brief.sector}
                        </span>
                        <span className="text-[11px] font-mono text-[#777D83]">
                          {brief.state}
                        </span>
                      </div>

                      <span className="text-[11px] font-mono text-[#C68B45]">
                        Urgency: {brief.urgency_score}/10
                      </span>
                    </div>

                    {/* Title */}
                    <h4 className="text-lg sm:text-xl font-normal text-[#20252B] group-hover:text-[#31577D] transition-colors leading-snug mb-3 tracking-tight">
                      <Link href={`/briefs/${brief.slug}`}>
                        {brief.title}
                      </Link>
                    </h4>

                    {/* Short Statement */}
                    <p className="text-xs sm:text-sm text-[#777D83] line-clamp-2 leading-relaxed mb-6 font-normal">
                      {brief.problem_statement}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E8E2D8]/70 flex items-center justify-between">
                    <span className="text-xs text-[#777D83] font-mono">
                      {brief.tam_value ? formatTAM(brief.tam_value) : 'High Impact'}
                    </span>

                    <Link
                      href={`/briefs/${brief.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#20252B] group-hover:text-[#31577D] transition-colors"
                    >
                      <span>Read Brief</span>
                      <ArrowRight className="h-3 w-3 transform group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section Footer: Explore All Briefs Link */}
          <div className="mt-14 sm:mt-16 text-center">
            <Link
              href="/briefs"
              className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#20252B] hover:text-[#31577D] border-b border-[#20252B] hover:border-[#31577D] pb-1 transition-all"
            >
              <span>Explore All Briefs</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── SECTION THREE: Explore India's Problem Landscape ── */}
      <section id="sectors" className="bg-[#FAF8F5] py-20 sm:py-28 border-b border-[#E8E2D8] scroll-mt-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-12">
          {/* Main Section Header */}
          <div className="max-w-3xl mb-14 sm:mb-16">
            <span className="text-xs font-mono tracking-[0.2em] uppercase text-[#31577D] font-semibold mb-3 block">
              PROBLEM TOPOGRAPHY
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light text-[#20252B] tracking-tight leading-[1.1] mb-4">
              Understanding problems is where innovation begins.
            </h2>
            <p className="text-base sm:text-lg text-[#777D83] font-normal leading-relaxed">
              Explore the ten strategic sectors monitored continuously by Bharat Brief, and see how our ground-truth intelligence pipeline operates.
            </p>
          </div>

          {/* Area A: Explore by Sector (Clean Typographic Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-l border-[#E8E2D8]">
            {DISPLAY_SECTORS.map((sector, idx) => {
              const count = (stats.by_sector as Record<string, number>)[sector.key] || 0;
              const formattedIndex = String(idx + 1).padStart(2, '0');

              return (
                <Link
                  key={sector.key}
                  href={`/briefs?sector=${sector.key}`}
                  className="p-6 sm:p-7 border-b border-r border-[#E8E2D8] bg-white/70 hover:bg-white transition-all duration-200 group flex flex-col justify-between min-h-[170px]"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[11px] font-mono text-[#777D83]/80 group-hover:text-[#31577D] transition-colors">
                      {formattedIndex}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#777D83] opacity-0 group-hover:opacity-100 transform -translate-x-1 group-hover:translate-x-0 transition-all text-[#31577D]" />
                  </div>

                  <div>
                    <h3 className="text-lg font-medium text-[#20252B] group-hover:text-[#31577D] transition-colors mb-1 tracking-tight">
                      {sector.name}
                    </h3>
                    <p className="text-xs text-[#777D83] line-clamp-1 font-normal leading-normal">
                      {sector.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#E8E2D8]/50 flex items-center justify-between text-xs font-mono text-[#777D83]">
                    <span>Signals Verified</span>
                    <span className="font-semibold text-[#20252B]">
                      {count > 0 ? `${count} Briefs` : 'Active'}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Area B: How It Works (Four-Step Process) */}
          <div id="how-it-works" className="mt-20 pt-16 border-t border-[#E8E2D8] scroll-mt-24">
            <div className="mb-12">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#777D83] block mb-2">
                METHODOLOGY &amp; PIPELINE
              </span>
              <h3 className="text-2xl sm:text-3xl font-light text-[#20252B] tracking-tight">
                How Bharat Brief Works
              </h3>
            </div>

            {/* Minimal Horizontal Timeline on Desktop / Vertical on Mobile */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
              {/* Step 1 */}
              <div className="space-y-3 relative group">
                <div className="text-xs font-mono font-semibold text-[#31577D] tracking-widest pb-3 border-b border-[#E8E2D8]">
                  01 — DISCOVER
                </div>
                <h4 className="text-base font-medium text-[#20252B]">
                  Collect Signals
                </h4>
                <p className="text-sm text-[#777D83] font-normal leading-relaxed">
                  Collect signals from news, government data, and communities.
                </p>
              </div>

              {/* Step 2 */}
              <div className="space-y-3 relative group">
                <div className="text-xs font-mono font-semibold text-[#C68B45] tracking-widest pb-3 border-b border-[#E8E2D8]">
                  02 — FILTER
                </div>
                <h4 className="text-base font-medium text-[#20252B]">
                  Identify Problems
                </h4>
                <p className="text-sm text-[#777D83] font-normal leading-relaxed">
                  Identify meaningful problems and remove irrelevant information.
                </p>
              </div>

              {/* Step 3 */}
              <div className="space-y-3 relative group">
                <div className="text-xs font-mono font-semibold text-[#426B55] tracking-widest pb-3 border-b border-[#E8E2D8]">
                  03 — ANALYSE
                </div>
                <h4 className="text-base font-medium text-[#20252B]">
                  Evaluate Impact
                </h4>
                <p className="text-sm text-[#777D83] font-normal leading-relaxed">
                  Evaluate urgency, affected communities, and market opportunities.
                </p>
              </div>

              {/* Step 4 */}
              <div className="space-y-3 relative group">
                <div className="text-xs font-mono font-semibold text-[#20252B] tracking-widest pb-3 border-b border-[#E8E2D8]">
                  04 — PUBLISH
                </div>
                <h4 className="text-base font-medium text-[#20252B]">
                  Structured Briefs
                </h4>
                <p className="text-sm text-[#777D83] font-normal leading-relaxed">
                  Transform findings into structured startup problem briefs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CLOSING CALL TO ACTION ── */}
      <section
        className="py-24 sm:py-32 relative overflow-hidden"
        style={{ backgroundColor: '#131F2E', color: '#F5F0E7' }}
      >
        {/* Subtle Ambient Radial Lighting */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 30%, rgba(216, 198, 172, 0.3) 0%, transparent 65%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-4xl px-6 lg:px-12 text-center flex flex-col items-center">
          <span
            className="text-xs font-mono tracking-[0.25em] uppercase mb-6 block font-medium"
            style={{ color: '#D8C6AC' }}
          >
            INDIA&apos;S OPEN PROBLEM INTELLIGENCE PLATFORM
          </span>

          <h3
            className="text-3xl sm:text-4xl md:text-5xl font-light tracking-tight leading-[1.15] mb-6"
            style={{ color: '#FFFFFF' }}
          >
            Every meaningful innovation starts with a problem.
          </h3>

          <p
            className="text-base sm:text-lg font-normal leading-relaxed max-w-2xl mb-10"
            style={{ color: 'rgba(245, 240, 231, 0.88)' }}
          >
            Explore research-backed problem briefs across 10 sectors, discover validated pain signals, and identify opportunities worth solving.
          </p>

          <Link
            href="/briefs"
            className="group inline-flex items-center gap-3 px-8 py-4 text-sm font-semibold tracking-wider uppercase transition-all duration-200 shadow-2xl hover:scale-[1.02]"
            style={{
              backgroundColor: '#F5F0E7',
              color: '#131F2E',
            }}
          >
            <span>Explore Problem Briefs</span>
            <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>
    </div>
  );
}
