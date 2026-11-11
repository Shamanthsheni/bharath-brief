'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterBar } from '@/components/FilterBar';
import { BriefGrid } from '@/components/BriefGrid';
import type { BriefListResponse, BriefStatsResponse, SortOption } from '@/lib/types';
import { ChevronLeft, ChevronRight, LayoutGrid, List, X, AlertCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';

function BriefFeedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState<BriefListResponse | null>(null);
  const [stats, setStats] = useState<BriefStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      try {
        const params = searchParams.toString();
        const res = await fetch(`/api/briefs?${params}`);
        if (!res.ok) {
          throw new Error(`Failed to load briefs (Status: ${res.status})`);
        }
        const json = await res.json();
        if (!ignore) {
          setData(json);
          setLoading(false);
        }
      } catch (err: unknown) {
        if (!ignore) {
          console.error('Failed to fetch briefs:', err);
          setError(err instanceof Error ? err.message : 'Unable to connect to intelligence database.');
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      ignore = true;
    };
  }, [searchParams]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    const params = searchParams.toString();
    fetch(`/api/briefs?${params}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        setData(json);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load briefs.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetch('/api/briefs/stats')
      .then((r) => r.json())
      .then((d) => setStats(d))
      .catch(() => {});
  }, []);

  const currentPage = parseInt(searchParams.get('page') || '1');
  const totalPages = data?.pages || 1;
  const currentSort = (searchParams.get('sort') || 'latest') as SortOption;

  const currentSectors = searchParams.get('sector')?.split(',').filter(Boolean) || [];
  const currentSources = searchParams.get('source_type')?.split(',').filter(Boolean) || [];
  const currentState = searchParams.get('state') || '';
  const currentQ = searchParams.get('q') || '';
  const currentUrgency = parseInt(searchParams.get('urgency_min') || '1');

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`/briefs?${params.toString()}`, { scroll: false });
  };

  const removeSector = (sectorToRemove: string) => {
    const updated = currentSectors.filter((s) => s !== sectorToRemove);
    updateParam('sector', updated.join(','));
  };

  const clearAllFilters = () => {
    router.push('/briefs', { scroll: false });
  };

  const hasActiveFilters =
    currentSectors.length > 0 ||
    currentSources.length > 0 ||
    currentState ||
    currentQ ||
    currentUrgency > 1;

  const totalBriefsCount = stats?.total || data?.total || 0;

  return (
    <div className="min-h-screen bg-[#FAF8F5] pt-28 sm:pt-36 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ── 1. Editorial Page Header ── */}
        <header className="mb-12 sm:mb-16 pb-8 border-b border-[#E8E2D8]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <span className="text-xs font-mono tracking-[0.25em] uppercase text-[#31577D] font-semibold mb-3 block">
                BHARAT BRIEF / DISCOVER
              </span>
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-light text-[#20252B] tracking-tight leading-[1.1] mb-4"
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                Explore India&apos;s problem landscape.
              </h1>
              <p className="text-base sm:text-lg text-[#777D83] font-normal leading-relaxed max-w-2xl">
                Discover emerging challenges across sectors, regions, and communities. Every brief brings together real-world signals, research, and opportunities worth investigating.
              </p>
            </div>

            {/* Dynamic Total Briefs Indicator */}
            <div className="shrink-0 flex items-center gap-3 self-start md:self-end px-4 py-2.5 rounded-full border border-[#E8E2D8] bg-white shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#426B55] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#426B55]" />
              </span>
              <span className="text-xs font-mono font-medium text-[#20252B]">
                {totalBriefsCount > 0 ? `${totalBriefsCount} Published Briefs` : 'Problem Intelligence'}
              </span>
            </div>
          </div>
        </header>

        {/* ── 2. Main Two-Column Discovery Layout ── */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10 items-start">
          {/* Left: Filter Sidebar */}
          <FilterBar sectorCounts={stats?.by_sector || {}} />

          {/* Right: Problem Brief Listing Area */}
          <main className="flex-1 min-w-0 w-full">
            {/* Top Toolbar: Results count, active filters, sort dropdown, and view toggle */}
            <div className="pb-6 mb-6 border-b border-[#E8E2D8]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-[#20252B]">
                  {loading && !data ? (
                    <span className="text-[#777D83]">Loading problem intelligence...</span>
                  ) : (
                    <>
                      Showing <strong className="font-semibold text-[#20252B]">{data?.briefs?.length || 0}</strong> of{' '}
                      <strong className="font-semibold text-[#20252B]">{data?.total || 0}</strong> problem briefs
                    </>
                  )}
                </p>
              </div>

              {/* Controls: Sort Dropdown & Grid/List Toggle */}
              <div className="flex items-center gap-3">
                {/* Sort Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#777D83] hidden sm:inline">
                    Sort:
                  </span>
                  <select
                    value={currentSort}
                    onChange={(e) => updateParam('sort', e.target.value === 'latest' ? '' : e.target.value)}
                    className="text-xs font-medium bg-white border border-[#E8E2D8] rounded-lg px-3 py-1.5 text-[#20252B] outline-none focus:border-[#31577D] cursor-pointer"
                  >
                    <option value="latest">Latest</option>
                    <option value="urgent">Most Urgent</option>
                    <option value="tam">Highest Market Opportunity</option>
                  </select>
                </div>

                {/* Grid / List View Toggle */}
                <div className="hidden sm:flex items-center border border-[#E8E2D8] rounded-lg p-0.5 bg-white">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-1.5 rounded transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-[#31577D] text-white'
                        : 'text-[#777D83] hover:text-[#20252B]'
                    }`}
                    aria-label="Grid view"
                    title="Grid view"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded transition-colors ${
                      viewMode === 'list'
                        ? 'bg-[#31577D] text-white'
                        : 'text-[#777D83] hover:text-[#20252B]'
                    }`}
                    aria-label="List view"
                    title="List view"
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips Row */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <span className="text-xs font-mono text-[#777D83] mr-1">Active:</span>

                {currentQ && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-white border border-[#E8E2D8] text-[#20252B]">
                    <span>&quot;{currentQ}&quot;</span>
                    <button
                      onClick={() => updateParam('q', '')}
                      className="hover:text-red-600 ml-0.5"
                      aria-label="Remove search filter"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}

                {currentSectors.map((sector) => (
                  <span
                    key={sector}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-[#31577D]/10 text-[#31577D] border border-[#31577D]/20 capitalize"
                  >
                    <span>{sector}</span>
                    <button
                      onClick={() => removeSector(sector)}
                      className="hover:text-red-600 ml-0.5"
                      aria-label={`Remove ${sector} filter`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}

                {currentState && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-white border border-[#E8E2D8] text-[#20252B]">
                    <span>State: {currentState}</span>
                    <button
                      onClick={() => updateParam('state', '')}
                      className="hover:text-red-600 ml-0.5"
                      aria-label="Remove state filter"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}

                {currentUrgency > 1 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-white border border-[#E8E2D8] text-[#20252B]">
                    <span>Urgency ≥ {currentUrgency}</span>
                    <button
                      onClick={() => updateParam('urgency_min', '')}
                      className="hover:text-red-600 ml-0.5"
                      aria-label="Remove urgency filter"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}

                <button
                  onClick={clearAllFilters}
                  className="text-xs font-mono text-[#777D83] hover:text-[#20252B] underline underline-offset-2 ml-1"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50/50 p-6 my-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold text-red-900">Unable to load problem briefs</h4>
                    <p className="text-xs text-red-700 mt-0.5">{error}</p>
                  </div>
                </div>
                <button
                  onClick={handleRetry}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 transition-colors shrink-0"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            )}

            {/* ── 3. Problem Brief Results Grid / List ── */}
            <BriefGrid
              briefs={data?.briefs || []}
              loading={loading}
              viewMode={viewMode}
              onClearFilters={clearAllFilters}
            />

            {/* ── 4. Editorial Pagination ── */}
            {totalPages > 1 && (
              <nav aria-label="Pagination" className="flex items-center justify-center gap-2 mt-12 pt-8 border-t border-[#E8E2D8]">
                {currentPage > 1 && (
                  <Link
                    href={`/briefs?${new URLSearchParams({ ...Object.fromEntries(searchParams), page: String(currentPage - 1) }).toString()}`}
                    className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono uppercase tracking-wider text-[#777D83] hover:text-[#20252B] bg-white border border-[#E8E2D8] rounded-lg hover:border-[#31577D]/50 transition-colors"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Previous
                  </Link>
                )}

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    const isActive = pageNum === currentPage;
                    return (
                      <Link
                        key={pageNum}
                        href={`/briefs?${new URLSearchParams({ ...Object.fromEntries(searchParams), page: String(pageNum) }).toString()}`}
                        className={`w-9 h-9 flex items-center justify-center text-xs font-mono rounded-lg transition-colors ${
                          isActive
                            ? 'bg-[#20252B] text-[#F5F0E7] font-semibold shadow-sm'
                            : 'text-[#777D83] bg-white border border-[#E8E2D8] hover:border-[#31577D]/50 hover:text-[#20252B]'
                        }`}
                      >
                        {pageNum}
                      </Link>
                    );
                  })}
                </div>

                {currentPage < totalPages && (
                  <Link
                    href={`/briefs?${new URLSearchParams({ ...Object.fromEntries(searchParams), page: String(currentPage + 1) }).toString()}`}
                    className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono uppercase tracking-wider text-[#777D83] hover:text-[#20252B] bg-white border border-[#E8E2D8] rounded-lg hover:border-[#31577D]/50 transition-colors"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </nav>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function BriefsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] pt-28 sm:pt-36 pb-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-12 pb-8 border-b border-[#E8E2D8] animate-pulse">
              <div className="h-4 w-32 bg-[#E8E2D8]/60 rounded mb-3" />
              <div className="h-10 w-96 max-w-full bg-[#E8E2D8]/70 rounded mb-4" />
              <div className="h-5 w-80 max-w-full bg-[#E8E2D8]/50 rounded" />
            </div>
            <BriefGrid briefs={[]} loading={true} />
          </div>
        </div>
      }
    >
      <BriefFeedContent />
    </Suspense>
  );
}
