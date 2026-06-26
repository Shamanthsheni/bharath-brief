'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface UrgencyMeterProps {
  score: number;
  showLabel?: boolean;
  className?: string;
}

function getUrgencyColor(score: number): string {
  if (score <= 4) return 'var(--urgency-low)';
  if (score <= 7) return 'var(--urgency-mid)';
  return 'var(--urgency-high)';
}

function getUrgencyLabel(score: number): string {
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
  const width = `${score * 10}%`;

  return (
    <div className={cn('space-y-1', className)} ref={ref}>
      {showLabel && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold" style={{ color }}>
            Urgency {score}/10 — {getUrgencyLabel(score)}
          </span>
        </div>
      )}
      <div className="h-1 w-full rounded-full bg-ink-100 overflow-hidden">
        <div
          className="urgency-meter rounded-full"
          style={{
            width: isVisible ? width : '0%',
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
}
