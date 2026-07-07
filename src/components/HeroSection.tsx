'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { ArrowRight, Zap, Globe, MapPin, Clock } from 'lucide-react';

interface CounterProps {
  end: number;
  suffix?: string;
  duration?: number;
}

function AnimatedCounter({ end, suffix = '', duration = 1500 }: CounterProps) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (end === 0) return;
    let start = 0;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [end, duration]);

  return (
    <span className="counter-animate">
      {count.toLocaleString('en-IN')}{suffix}
    </span>
  );
}

interface HeroSectionProps {
  totalBriefs: number;
  totalStates: number;
  lastUpdated: string | null;
}

export function HeroSection({ totalBriefs, totalStates, lastUpdated }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, var(--brand) 1px, transparent 0)`,
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-8 md:pt-24 md:pb-12">
        <div className="max-w-3xl">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase mb-6"
            style={{ backgroundColor: 'var(--accent-light)', color: 'var(--accent)' }}>
            <Zap className="h-3 w-3" />
            Updated daily from 5+ free sources
          </div>

          {/* Headline */}
          <h1
            className="text-4xl sm:text-5xl md:text-[56px] font-extrabold leading-[1.1] mb-6"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
          >
            India&apos;s Problems,{' '}
            <span style={{ color: 'var(--brand)' }}>Structured</span>{' '}
            for Solvers
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-ink-500 leading-relaxed mb-8 max-w-2xl">
            Real pain signals from Google News, GDELT, and government data.
            Converted into actionable startup briefs with market sizing and
            validation steps. Updated daily.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap gap-4 mb-12">
            <Link href="/briefs">
              <Button size="lg">
                Browse Problems
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/api-docs">
              <Button variant="outline" size="lg">
                Request API Access
              </Button>
            </Link>
          </div>

          {/* Live counters */}
          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-brand" />
              <span className="font-bold text-ink-900">
                <AnimatedCounter end={totalBriefs} />
              </span>
              <span className="text-ink-500">Problems</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-accent" />
              <span className="font-bold text-ink-900">10</span>
              <span className="text-ink-500">Sectors</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-health" />
              <span className="font-bold text-ink-900">
                <AnimatedCounter end={totalStates || 28} />
              </span>
              <span className="text-ink-500">States</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-agri" />
              <span className="text-ink-500">
                {lastUpdated ? `Updated ${new Date(lastUpdated).toLocaleDateString('en-IN')}` : 'Updated today'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Saffron bottom border */}
      <div className="h-[3px]" style={{ background: 'linear-gradient(90deg, var(--accent), var(--brand))' }} />
    </section>
  );
}
