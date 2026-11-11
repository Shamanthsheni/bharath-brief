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
        'inline-flex items-center gap-1.5 font-medium rounded-full border border-[#31577D]/20 bg-[#31577D]/5 text-[#31577D]',
        size === 'sm' && 'px-2.5 py-0.5 text-xs',
        size === 'md' && 'px-3 py-1 text-xs',
        className
      )}
    >
      {showEmoji && <span className="leading-none">{config.emoji}</span>}
      {config.label}
    </span>
  );
}
