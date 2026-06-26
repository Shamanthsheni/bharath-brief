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

export function Badge({ sector, size = 'sm', showEmoji = true, className }: BadgeProps) {
  const config = SECTOR_CONFIG[sector];
  if (!config) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-semibold uppercase tracking-wider',
        size === 'sm' && 'px-2 py-0.5 text-[11px]',
        size === 'md' && 'px-3 py-1 text-xs',
        className
      )}
      style={{
        backgroundColor: config.bg,
        color: config.color,
      }}
    >
      {showEmoji && <span className="leading-none">{config.emoji}</span>}
      {config.label}
    </span>
  );
}
