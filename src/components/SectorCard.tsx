'use client';

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export interface SectorItem {
  key: string;
  name: string;
  desc: string;
  image: string;
}

interface SectorCardProps {
  sector: SectorItem;
  index: number;
  briefCount: number;
}

/**
 * Calculates distance from (x, y) to the farthest corner of a rectangle (width, height)
 * with a safety margin to guarantee 100% corner coverage.
 */
function getFarthestCornerDistance(x: number, y: number, width: number, height: number): number {
  const dTL = Math.hypot(x, y);
  const dTR = Math.hypot(width - x, y);
  const dBL = Math.hypot(x, height - y);
  const dBR = Math.hypot(width - x, height - y);
  return Math.ceil(Math.max(dTL, dTR, dBL, dBR)) + 6;
}

function applyClip(el: HTMLElement, clip: string, transition?: string) {
  if (transition !== undefined) {
    el.style.transition = transition;
  }
  el.style.clipPath = clip;
  el.style.setProperty('-webkit-clip-path', clip);
}

export function SectorCard({ sector, index, briefCount }: SectorCardProps) {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const formattedIndex = String(index + 1).padStart(2, '0');

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerEnter = (e: React.PointerEvent<HTMLAnchorElement>) => {
    // On touch devices without hover, preserve standard tap behavior
    if (e.pointerType === 'touch') return;

    const card = cardRef.current;
    const reveal = revealRef.current;
    if (!card || !reveal) return;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const rect = card.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    const maxRadius = getFarthestCornerDistance(x, y, rect.width, rect.height);

    // Store custom properties on the card element
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
    card.style.setProperty('--max-radius', `${maxRadius}px`);

    setIsHovered(true);

    const isReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isReducedMotion) {
      applyClip(reveal, 'none', 'opacity 300ms ease');
      reveal.style.opacity = '1';
      return;
    }

    // Set origin at exact cursor entry point with 0px radius without transition
    reveal.style.opacity = '1';
    applyClip(reveal, `circle(0px at ${x}px ${y}px)`, 'none');

    // Force layout reflow so the browser registers the 0px starting point
    void reveal.offsetHeight;

    // Expand circular reveal from cursor origin to full card coverage
    rafRef.current = requestAnimationFrame(() => {
      if (!revealRef.current) return;
      const targetClip = `circle(${maxRadius}px at ${x}px ${y}px)`;
      const transition =
        'clip-path 650ms cubic-bezier(0.22, 1, 0.36, 1), -webkit-clip-path 650ms cubic-bezier(0.22, 1, 0.36, 1)';
      applyClip(revealRef.current, targetClip, transition);
    });
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === 'touch') return;

    const card = cardRef.current;
    const reveal = revealRef.current;
    if (!card || !reveal) return;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const rect = card.getBoundingClientRect();
    const rawX = Math.round(e.clientX - rect.left);
    const rawY = Math.round(e.clientY - rect.top);

    // Clamp exit position to card boundaries
    const exitX = Math.max(0, Math.min(rect.width, rawX));
    const exitY = Math.max(0, Math.min(rect.height, rawY));

    // Store exit coordinates in CSS custom properties
    card.style.setProperty('--exit-x', `${exitX}px`);
    card.style.setProperty('--exit-y', `${exitY}px`);

    setIsHovered(false);

    const isReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isReducedMotion) {
      reveal.style.transition = 'opacity 250ms ease';
      reveal.style.opacity = '0';
      return;
    }

    // Collapse the circular reveal back towards the cursor exit point
    const exitClip = `circle(0px at ${exitX}px ${exitY}px)`;
    const transition =
      'clip-path 500ms cubic-bezier(0.22, 1, 0.36, 1), -webkit-clip-path 500ms cubic-bezier(0.22, 1, 0.36, 1)';
    applyClip(reveal, exitClip, transition);
  };

  return (
    <Link
      ref={cardRef}
      href={`/briefs?sector=${sector.key}`}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden p-6 sm:p-7 border-b border-r border-[#E8E2D8] bg-[#F5F0E7] flex flex-col justify-between min-h-[180px] group transition-colors duration-300 select-none"
      style={{
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {/* ── Circular Bubble Reveal Layer ── */}
      <div
        ref={revealRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden"
        style={{
          clipPath: 'circle(0px at 50% 50%)',
          WebkitClipPath: 'circle(0px at 50% 50%)',
          willChange: 'clip-path',
        }}
      >
        {/* Sector Hover Photographic Asset */}
        <Image
          src={sector.image}
          alt={sector.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
          className="object-cover object-center scale-[1.02]"
          priority={false}
        />

        {/* Dark Slate Scrim Overlay ensuring high text contrast against any image */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 24, 36, 0.7) 0%, rgba(16, 24, 36, 0.62) 50%, rgba(16, 24, 36, 0.78) 100%)',
          }}
        />
      </div>

      {/* ── Text & Content Layer (Kept above reveal layer) ── */}
      <div className="relative z-10 flex flex-col justify-between h-full pointer-events-none">
        {/* Top: Sector Index & Arrow Indicator */}
        <div className="flex items-center justify-between mb-4">
          <span
            className="text-[11px] font-mono transition-colors duration-300 font-medium"
            style={{
              color: isHovered ? 'rgba(255, 255, 255, 0.9)' : 'rgba(119, 125, 131, 0.8)',
              textShadow: isHovered ? '0 1px 2px rgba(0, 0, 0, 0.5)' : 'none',
            }}
          >
            {formattedIndex}
          </span>
          <ArrowRight
            className={`h-3.5 w-3.5 transition-all duration-300 transform ${
              isHovered
                ? 'text-white opacity-100 translate-x-0'
                : 'text-[#777D83] opacity-0 -translate-x-1'
            }`}
          />
        </div>

        {/* Center: Sector Name & Concise Scope */}
        <div className="my-auto py-1">
          <h3
            className="text-lg font-semibold transition-colors duration-300 mb-1 tracking-tight"
            style={{
              color: isHovered ? '#FFFFFF' : '#20252B',
              textShadow: isHovered ? '0 1px 3px rgba(0, 0, 0, 0.6)' : 'none',
            }}
          >
            {sector.name}
          </h3>
          <p
            className="text-xs line-clamp-1 font-normal leading-normal transition-colors duration-300"
            style={{
              color: isHovered ? 'rgba(255, 255, 255, 0.92)' : '#777D83',
              textShadow: isHovered ? '0 1px 2px rgba(0, 0, 0, 0.5)' : 'none',
            }}
          >
            {sector.desc}
          </p>
        </div>

        {/* Bottom: Signal Metric */}
        <div
          className="mt-4 pt-3 border-t flex items-center justify-between text-xs font-mono transition-colors duration-300"
          style={{
            borderColor: isHovered ? 'rgba(255, 255, 255, 0.25)' : 'rgba(232, 226, 216, 0.7)',
            color: isHovered ? 'rgba(255, 255, 255, 0.88)' : '#777D83',
            textShadow: isHovered ? '0 1px 2px rgba(0, 0, 0, 0.5)' : 'none',
          }}
        >
          <span>Signals Verified</span>
          <span
            className="font-semibold transition-colors duration-300"
            style={{
              color: isHovered ? '#FFFFFF' : '#20252B',
              textShadow: isHovered ? '0 1px 2px rgba(0, 0, 0, 0.5)' : 'none',
            }}
          >
            {briefCount > 0 ? `${briefCount} Briefs` : 'Active'}
          </span>
        </div>
      </div>
    </Link>
  );
}
