'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { FilterBar } from '@/components/FilterBar';
import { BriefGrid } from '@/components/BriefGrid';
import type { Brief, BriefListResponse, BriefStatsResponse } from '@/lib/types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

function BriefFeedContent() {
  const searchParams = useSearchParams();
  const [data, setData] = useState<BriefListResponse | null>(null);
  const [stats, setStats] = useState<BriefStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchBriefs = useCallback(async () => {
    setLoading(true);
    try {
      const params = searchParams.toString();
      const res = await fetch(`/api/briefs?${params}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to fetch briefs:', err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchBriefs();
  }, [fetchBriefs]);

  useEffect(() => {
    fetch('/api/briefs/stats')
      .then((r) => r.json())
      .then((d) => setStats(d))
      .catch(() => {});
  }, []);

  const currentPage = parseInt(searchParams.get('page') || '1');
  const totalPages = data?.pages || 1;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex gap-8">
        {/* Sidebar */}
        <FilterBar sectorCounts={stats?.by_sector || {}} />

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Result count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-ink-500">
              {data && !loading ? (
                <>
                  Showing{' '}
                  <strong className="text-ink-900">{data.briefs.length}</strong>{' '}
                  of <strong className="text-ink-900">{data.total}</strong> problems
                </>
              ) : (
                'Loading problems...'
              )}
            </p>
          </div>

          {/* Grid */}
          <BriefGrid briefs={data?.briefs || []} loading={loading} />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              {currentPage > 1 && (
                <Link
                  href={`/briefs?${new URLSearchParams({ ...Object.fromEntries(searchParams), page: String(currentPage - 1) }).toString()}`}
                  className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-ink-500 rounded-lg border border-border hover:bg-ink-100"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous
                </Link>
              )}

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
                return (
                  <Link
                    key={pageNum}
                    href={`/briefs?${new URLSearchParams({ ...Object.fromEntries(searchParams), page: String(pageNum) }).toString()}`}
                    className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      pageNum === currentPage
                        ? 'bg-brand text-white'
                        : 'text-ink-500 border border-border hover:bg-ink-100'
                    }`}
                  >
                    {pageNum}
                  </Link>
                );
              })}

              {currentPage < totalPages && (
                <Link
                  href={`/briefs?${new URLSearchParams({ ...Object.fromEntries(searchParams), page: String(currentPage + 1) }).toString()}`}
                  className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-ink-500 rounded-lg border border-border hover:bg-ink-100"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BriefsPage() {
  return (
    <Suspense fallback={
      <div className="mx-auto max-w-7xl px-4 py-8">
        <BriefGrid briefs={[]} loading={true} />
      </div>
    }>
      <BriefFeedContent />
    </Suspense>
  );
}
