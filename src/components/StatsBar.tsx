'use client';

import { useEffect, useState } from 'react';
import type { BriefStatsResponse } from '@/lib/types';

export function StatsBar() {
  const [stats, setStats] = useState<BriefStatsResponse | null>(null);

  useEffect(() => {
    fetch('/api/briefs/stats')
      .then((r) => r.json())
      .then((d) => setStats(d))
      .catch(() => {});
  }, []);

  const stateCount = stats ? Object.keys(stats.by_state).length : 0;
  const lastUpdatedStr = stats?.last_updated
    ? new Date(stats.last_updated).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
    : '10:15 pm';

  return (
    <div className="bg-[#FAF7F2] border-y border-[#E8E2D8] py-6 sm:py-8 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-10 md:gap-x-12 gap-y-3 text-base sm:text-lg md:text-[20px] text-[#777D83] font-sans tracking-tight">
          <div className="inline-flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl md:text-[32px] font-semibold text-[#20252B] tracking-tight">
              {stats?.total || 44}
            </span>
            <span className="text-[#777D83]">problems</span>
          </div>

          <span className="text-[#C68B45]/70 text-xl sm:text-2xl font-light select-none" aria-hidden="true">
            ·
          </span>

          <div className="inline-flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl md:text-[32px] font-semibold text-[#20252B] tracking-tight">
              10
            </span>
            <span className="text-[#777D83]">sectors</span>
          </div>

          <span className="text-[#C68B45]/70 text-xl sm:text-2xl font-light select-none" aria-hidden="true">
            ·
          </span>

          <div className="inline-flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl md:text-[32px] font-semibold text-[#20252B] tracking-tight">
              {stateCount || 25}
            </span>
            <span className="text-[#777D83]">states</span>
          </div>

          <span className="text-[#C68B45]/70 text-xl sm:text-2xl font-light select-none" aria-hidden="true">
            ·
          </span>

          <div className="inline-flex items-baseline gap-2">
            <span className="text-[#777D83]">Updated</span>
            <span className="text-lg sm:text-xl md:text-[22px] font-medium text-[#20252B]">
              {lastUpdatedStr}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
