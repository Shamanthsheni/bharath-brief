'use client';

import { useEffect, useRef, useState } from 'react';
import { cn, getUrgencyColor, getUrgencyBg, getUrgencyLabel } from '@/lib/utils';

export { getUrgencyColor, getUrgencyBg, getUrgencyLabel };

interface UrgencyMeterProps {
  score: number;
  showLabel?: boolean;
  className?: string;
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
