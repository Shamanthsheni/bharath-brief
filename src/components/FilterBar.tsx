'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SearchBar } from '@/components/ui/SearchBar';
import { SECTORS, SOURCE_TYPES } from '@/lib/types';
import { SECTOR_CONFIG, SOURCE_LABELS, INDIAN_STATES, cn } from '@/lib/utils';
import type { Sector, SourceType, SortOption } from '@/lib/types';
import { SlidersHorizontal, X } from 'lucide-react';

interface FilterBarProps {
  sectorCounts?: Record<string, number>;
}

export function FilterBar({ sectorCounts = {} }: FilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentSectors = searchParams.get('sector')?.split(',').filter(Boolean) || [];
  const currentSources = searchParams.get('source_type')?.split(',').filter(Boolean) || [];
  const currentState = searchParams.get('state') || '';
  const currentSort = (searchParams.get('sort') || 'latest') as SortOption;
  const currentQ = searchParams.get('q') || '';
  const currentUrgency = parseInt(searchParams.get('urgency_min') || '1');

  const updateFilters = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      for (const [key, value] of Object.entries(updates)) {
        if (value) params.set(key, value);
        else params.delete(key);
      }
      router.push(`/briefs?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  const toggleSector = (sector: string) => {
    const updated = currentSectors.includes(sector)
      ? currentSectors.filter((s) => s !== sector)
      : [...currentSectors, sector];
    updateFilters({ sector: updated.join(',') });
  };

  const toggleSource = (source: string) => {
    const updated = currentSources.includes(source)
      ? currentSources.filter((s) => s !== source)
      : [...currentSources, source];
    updateFilters({ source_type: updated.join(',') });
  };

  const clearAll = () => router.push('/briefs', { scroll: false });

  const hasFilters = currentSectors.length > 0 || currentSources.length > 0 ||
    currentState || currentQ || currentUrgency > 1 || currentSort !== 'latest';

  const filterContent = (
    <div className="space-y-6">
      <SearchBar value={currentQ} onChange={(q) => updateFilters({ q })} />

      <div>
        <h4 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-3">Sector</h4>
        <div className="space-y-1.5">
          {SECTORS.map((sector) => {
            const config = SECTOR_CONFIG[sector];
            const count = sectorCounts[sector] || 0;
            const active = currentSectors.includes(sector);
            return (
              <button key={sector} onClick={() => toggleSector(sector)}
                className={cn('flex items-center justify-between w-full px-3 py-1.5 rounded-lg text-sm transition-all',
                  active ? 'font-semibold' : 'text-ink-500 hover:bg-ink-100')}
                style={active ? { backgroundColor: config.bg, color: config.color } : {}}>
                <span className="flex items-center gap-2">
                  <span>{config.emoji}</span><span>{config.label}</span>
                </span>
                {count > 0 && <span className={cn('text-xs', active ? 'opacity-80' : 'text-ink-400')}>{count}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-3">State</h4>
        <select value={currentState} onChange={(e) => updateFilters({ state: e.target.value })}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink-700 outline-none focus:border-brand">
          <option value="">All States</option>
          {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-3">Min Urgency: {currentUrgency}</h4>
        <input type="range" min="1" max="10" value={currentUrgency}
          onChange={(e) => updateFilters({ urgency_min: e.target.value === '1' ? '' : e.target.value })}
          className="w-full accent-brand" />
      </div>

      <div>
        <h4 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-3">Source</h4>
        <div className="space-y-1.5">
          {SOURCE_TYPES.filter(s => s !== 'quora').map((source) => (
            <label key={source} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm cursor-pointer hover:bg-ink-100">
              <input type="checkbox" checked={currentSources.includes(source)} onChange={() => toggleSource(source)} className="accent-brand" />
              <span className={currentSources.includes(source) ? 'text-ink-900 font-medium' : 'text-ink-500'}>{SOURCE_LABELS[source as SourceType]}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-3">Sort By</h4>
        <div className="space-y-1.5">
          {[{ value: 'latest', label: 'Latest' }, { value: 'urgent', label: 'Most Urgent' }, { value: 'tam', label: 'Largest TAM' }].map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm cursor-pointer hover:bg-ink-100">
              <input type="radio" name="sort" checked={currentSort === opt.value}
                onChange={() => updateFilters({ sort: opt.value === 'latest' ? '' : opt.value })} className="accent-brand" />
              <span className={currentSort === opt.value ? 'text-ink-900 font-medium' : 'text-ink-500'}>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button onClick={clearAll} className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-ink-500 border border-border rounded-lg hover:bg-ink-100">
          <X className="h-3.5 w-3.5" /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <>
      <button className="lg:hidden fixed bottom-6 right-6 z-40 bg-brand text-white p-3 rounded-full shadow-lg"
        onClick={() => setMobileOpen(true)} aria-label="Open filters">
        <SlidersHorizontal className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-[300px] bg-surface p-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>Filters</h3>
              <button onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            {filterContent}
          </div>
        </div>
      )}

      <aside className="hidden lg:block w-[260px] shrink-0 sticky top-20 self-start max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
        {filterContent}
      </aside>
    </>
  );
}
