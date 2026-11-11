'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface UrgencyMeterProps {
  score: number;
  showLabel?: boolean;
  className?: string;
}

/**
 * Brand-aligned urgency colors:
 * - 1-5: Slate Blue (#31577D)
 * - 6-8: Muted Saffron (#C68B45)
 * - 9-10: Soft Muted Red (#B91C1C)
 */
export function getUrgencyColor(score: number): string {
  if (score <= 5) return '#31577D';
  if (score <= 8) return '#C68B45';
  return '#B91C1C';
}

export function getUrgencyBg(score: number): string {
  if (score <= 5) return 'rgba(49, 87, 125, 0.08)';
  if (score <= 8) return 'rgba(198, 139, 69, 0.1)';
  return 'rgba(185, 28, 28, 0.08)';
}

export function getUrgencyLabel(score: number): string {
  if (score <= 3) return 'Low';
  if (score <= 5) return 'Moderate';
  if (score <= 7) return 'High';
  if (score <= 9) return 'Critical';
  return 'Emergency';
}

export function UrgencyMeter({ score, showLabel = false, className }: UrgencyMeterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const color = getUrgencyColor(score);
  const width = `${Math.min(100, Math.max(10, score * 10))}%`;

  return (
    <div ref={ref} className={cn('w-full', className)}>
      {showLabel && (
        <div className="flex items-center justify-between text-xs font-mono mb-1.5">
          <span className="text-[#777D83] flex items-center gap-1.5">
            <span
              className="inline-block w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            Urgency Index
          </span>
          <span className="font-semibold text-[#20252B]">
            {score}/10 · {getUrgencyLabel(score)}
          </span>
        </div>
      )}
      <div className="h-1 w-full rounded-full bg-[#E8E2D8] overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            width: isVisible ? width : '0%',
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}
