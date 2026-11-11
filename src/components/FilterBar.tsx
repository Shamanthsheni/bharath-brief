'use client';

import { useCallback, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { SearchBar } from '@/components/ui/SearchBar';
import { SECTORS, SOURCE_TYPES } from '@/lib/types';
import { SECTOR_CONFIG, SOURCE_LABELS, INDIAN_STATES, cn } from '@/lib/utils';
import type { Sector, SourceType } from '@/lib/types';
import { SlidersHorizontal, X, RotateCcw } from 'lucide-react';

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

  const activeFilterCount =
    currentSectors.length +
    currentSources.length +
    (currentState ? 1 : 0) +
    (currentUrgency > 1 ? 1 : 0) +
    (currentQ ? 1 : 0);

  const filterContent = (
    <div className="space-y-6">
      {/* 1. Search */}
      <div>
        <label className="text-[11px] font-mono tracking-[0.16em] uppercase text-[#777D83] font-medium block mb-2">
          Search Intelligence
        </label>
        <SearchBar value={currentQ} onChange={(q) => updateFilters({ q })} />
      </div>

      <div className="h-px bg-[#E8E2D8]" />

      {/* 2. Sector Filters */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-[11px] font-mono tracking-[0.16em] uppercase text-[#777D83] font-medium block">
            Sector Landscape
          </label>
          {currentSectors.length > 0 && (
            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#31577D]/10 text-[#31577D]">
              {currentSectors.length} selected
            </span>
          )}
        </div>
        <div className="space-y-1">
          {SECTORS.map((sector) => {
            const config = SECTOR_CONFIG[sector as Sector];
            const count = sectorCounts[sector] || 0;
            const active = currentSectors.includes(sector);
            return (
              <button
                key={sector}
                type="button"
                onClick={() => toggleSector(sector)}
                className={cn(
                  'flex items-center justify-between w-full px-3 py-1.5 rounded-lg text-sm transition-all duration-150 group text-left',
                  active
                    ? 'bg-[#31577D] text-[#F5F0E7] font-medium shadow-sm'
                    : 'text-[#20252B] hover:bg-black/[0.04]'
                )}
              >
                <span className="truncate pr-2">{config?.label || sector}</span>
                <span
                  className={cn(
                    'text-xs font-mono shrink-0 transition-colors',
                    active ? 'text-[#F5F0E7]/80' : 'text-[#777D83] group-hover:text-[#20252B]'
                  )}
                >
                  {count > 0 ? count : '—'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-[#E8E2D8]" />

      {/* 3. State / Territory Filter */}
      <div>
        <label className="text-[11px] font-mono tracking-[0.16em] uppercase text-[#777D83] font-medium block mb-2">
          Region / State
        </label>
        <div className="relative">
          <select
            value={currentState}
            onChange={(e) => updateFilters({ state: e.target.value })}
            className="w-full rounded-lg border border-[#E8E2D8] bg-white px-3 py-2 text-sm text-[#20252B] outline-none focus:border-[#31577D] transition-colors appearance-none cursor-pointer"
          >
            <option value="">All India (Nationwide)</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#777D83]">
            ▼
          </div>
        </div>
      </div>

      <div className="h-px bg-[#E8E2D8]" />

      {/* 4. Minimum Urgency Slider */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-[11px] font-mono tracking-[0.16em] uppercase text-[#777D83] font-medium">
            Min Urgency
          </label>
          <span className="text-xs font-mono font-semibold text-[#20252B]">
            {currentUrgency > 1 ? `≥ ${currentUrgency}/10` : 'All'}
          </span>
        </div>
        <input
          type="range"
          min="1"
          max="10"
          value={currentUrgency}
          onChange={(e) =>
            updateFilters({
              urgency_min: e.target.value === '1' ? '' : e.target.value,
            })
          }
          className="w-full accent-[#31577D] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-mono text-[#777D83] mt-1">
          <span>1 (Low)</span>
          <span>5</span>
          <span>10 (Critical)</span>
        </div>
      </div>

      <div className="h-px bg-[#E8E2D8]" />

      {/* 5. Source Signal Type */}
      <div>
        <label className="text-[11px] font-mono tracking-[0.16em] uppercase text-[#777D83] font-medium block mb-2.5">
          Source Pipeline
        </label>
        <div className="space-y-2">
          {SOURCE_TYPES.filter((s) => s !== 'quora').map((source) => {
            const checked = currentSources.includes(source);
            return (
              <label
                key={source}
                className="flex items-center gap-2.5 text-sm cursor-pointer select-none group"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSource(source)}
                  className="rounded border-[#E8E2D8] text-[#31577D] focus:ring-[#31577D]/20 accent-[#31577D] h-4 w-4 cursor-pointer"
                />
                <span
                  className={cn(
                    'transition-colors',
                    checked ? 'text-[#20252B] font-medium' : 'text-[#777D83] group-hover:text-[#20252B]'
                  )}
                >
                  {SOURCE_LABELS[source as SourceType] || source}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 6. Clear All Filters Action */}
      {activeFilterCount > 0 && (
        <div className="pt-2">
          <button
            onClick={clearAll}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-mono uppercase tracking-wider text-[#777D83] hover:text-[#20252B] border border-[#E8E2D8] bg-white hover:bg-black/[0.02] rounded-lg transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            Reset all filters ({activeFilterCount})
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Mobile Floating Filter Drawer Trigger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#20252B] text-[#F5F0E7] shadow-xl hover:bg-[#31577D] transition-colors font-medium text-sm"
        aria-label="Open filter sidebar"
      >
        <SlidersHorizontal className="h-4 w-4" />
        <span>Filters</span>
        {activeFilterCount > 0 && (
          <span className="w-5 h-5 rounded-full bg-[#C68B45] text-[#20252B] text-xs font-mono font-bold flex items-center justify-center -mr-1">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Mobile Slide-over Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-[320px] max-w-[85vw] bg-[#FAF8F5] p-6 overflow-y-auto shadow-2xl border-l border-[#E8E2D8]">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E8E2D8]">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[#20252B] tracking-tight">
                  Filters
                </h3>
                {activeFilterCount > 0 && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#31577D]/10 text-[#31577D] font-medium">
                    {activeFilterCount} active
                  </span>
                )}
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1 text-[#777D83] hover:text-[#20252B] rounded transition-colors"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterContent}
          </div>
        </div>
      )}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-[270px] shrink-0 sticky top-24 self-start max-h-[calc(100vh-7rem)] overflow-y-auto overscroll-contain pr-4 pb-8 border-r border-[#E8E2D8] [scrollbar-width:thin] [scrollbar-color:#D8C6AC_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-[#D8C6AC]/70 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#777D83]">
        {filterContent}
      </aside>
    </>
  );
}
