'use client';

import { cn } from '@/lib/utils';
import { SECTOR_CONFIG } from '@/lib/utils';
import type { Sector } from '@/lib/types';

interface BadgeProps {
  sector: Sector;
  size?: 'sm' | 'md';
  showEmoji?: boolean;
  className?: string;
}

export function Badge({ sector, size = 'sm', showEmoji = false, className }: BadgeProps) {
  const config = SECTOR_CONFIG[sector];
  if (!config) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-mono uppercase tracking-[0.14em] font-medium rounded border border-[#E8E2D8] bg-[#FAF8F5] text-[#31577D]',
        size === 'sm' && 'px-2 py-0.5 text-[10px]',
        size === 'md' && 'px-2.5 py-1 text-[11px]',
        className
      )}
    >
      {showEmoji && <span className="leading-none">{config.emoji}</span>}
      {config.label}
    </span>
  );
}
