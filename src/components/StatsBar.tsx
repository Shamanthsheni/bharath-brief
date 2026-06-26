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
    : 'today';

  return (
    <div className="bg-surface-2 border-y border-border py-3">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-xs text-ink-500">
          <span>
            <strong className="text-ink-900">{stats?.total || '—'}</strong> problems
          </span>
          <span className="hidden sm:inline text-ink-300">·</span>
          <span>
            <strong className="text-ink-900">10</strong> sectors
          </span>
          <span className="hidden sm:inline text-ink-300">·</span>
          <span>
            <strong className="text-ink-900">{stateCount || '—'}</strong> states
          </span>
          <span className="hidden sm:inline text-ink-300">·</span>
          <span>
            Updated <strong className="text-ink-900">{lastUpdatedStr}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
