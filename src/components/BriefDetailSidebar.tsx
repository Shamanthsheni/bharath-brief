'use client';

import { useState, useEffect } from 'react';
import type { Brief, Sector } from '@/lib/types';
import { SECTOR_CONFIG, formatCount, formatTAM } from '@/lib/utils';
import {
  Check,
  Copy,
  Bookmark,
  ShieldCheck,
  MapPin,
  Calendar,
  ArrowUpRight
} from 'lucide-react';

interface BriefDetailSidebarProps {
  brief: Brief;
}

const SECTIONS = [
  { id: 'problem', number: '01', title: 'The Problem' },
  { id: 'evidence', number: '02', title: 'Evidence & Sources' },
  { id: 'affected', number: '03', title: 'Who Is Affected' },
  { id: 'market', number: '04', title: 'Market Opportunity' },
  { id: 'solutions', number: '05', title: 'Existing Solutions & Gaps' },
  { id: 'validation', number: '06', title: 'Validation Steps' },
];

export function BriefDetailSidebar({ brief }: BriefDetailSidebarProps) {
  const [activeSection, setActiveSection] = useState<string>('problem');
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  // Active section scroll spy
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;

      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const sectionEl = document.getElementById(SECTIONS[i].id);
        if (sectionEl) {
          const top = sectionEl.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(SECTIONS[i].id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCopyLink = async () => {
    try {
      if (typeof window !== 'undefined') {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
      }
    } catch {
      // fallback
    }
  };

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const sectorConfig = SECTOR_CONFIG[brief.sector as Sector];
  const shareUrl = typeof window !== 'undefined' ? window.location.href : `https://bharatbrief.vercel.app/briefs/${brief.slug}`;
  const shareText = `Explore "${brief.title}" on Bharat Brief — India's Open Problem Intelligence:`;

  return (
    <aside className="space-y-6 lg:sticky lg:top-28">
      {/* 1. Quick Table of Contents (Editorial Anchor Jump) */}
      <div className="rounded-xl border border-[#E8E2D8] bg-white p-5 sm:p-6 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E8E2D8]/70">
          <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#777D83] font-medium">
            Dossier Contents
          </span>
          <span className="text-[11px] font-mono text-[#31577D] font-medium">
            06 Sections
          </span>
        </div>

        <nav aria-label="Table of contents" className="space-y-1">
          {SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => handleScrollTo(sec.id)}
                type="button"
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs transition-all duration-200 group ${
                  isActive
                    ? 'bg-[#31577D]/8 text-[#31577D] font-medium'
                    : 'text-[#777D83] hover:text-[#20252B] hover:bg-[#FAF8F5]'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span
                    className={`font-mono text-[11px] transition-colors ${
                      isActive ? 'text-[#31577D] font-semibold' : 'text-[#777D83]/70 group-hover:text-[#777D83]'
                    }`}
                  >
                    {sec.number}
                  </span>
                  <span className="truncate">{sec.title}</span>
                </div>
                <span
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    isActive ? 'bg-[#31577D] scale-100' : 'bg-transparent scale-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      </div>

      {/* 2. Research Dossier Snapshot Spec Sheet */}
      <div className="rounded-xl border border-[#E8E2D8] bg-white p-5 sm:p-6 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#E8E2D8]/70">
          <ShieldCheck className="h-4 w-4 text-[#31577D]" />
          <h3 className="text-xs font-mono uppercase tracking-[0.16em] text-[#20252B] font-semibold">
            Intelligence Snapshot
          </h3>
        </div>

        <dl className="space-y-3.5 text-xs">
          <div className="flex items-center justify-between">
            <dt className="text-[#777D83] font-normal">Sector</dt>
            <dd className="font-medium text-[#20252B] flex items-center gap-1.5">
              <span>{sectorConfig?.emoji}</span>
              <span>{sectorConfig?.label || brief.sector}</span>
            </dd>
          </div>

          <div className="flex items-center justify-between">
            <dt className="text-[#777D83] font-normal">Geography</dt>
            <dd className="font-medium text-[#20252B] flex items-center gap-1 text-right truncate max-w-[65%]">
              <MapPin className="h-3 w-3 text-[#31577D] shrink-0" />
              <span className="truncate">
                {brief.district ? `${brief.district}, ` : ''}{brief.state}
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between">
            <dt className="text-[#777D83] font-normal">Affected Reach</dt>
            <dd className="font-medium font-mono text-[#20252B]">
              {brief.affected_count ? `${formatCount(brief.affected_count)} people` : 'Quantified below'}
            </dd>
          </div>

          {brief.tam_value && (
            <div className="flex items-center justify-between">
              <dt className="text-[#777D83] font-normal">Estimated TAM</dt>
              <dd className="font-semibold font-mono text-[#C68B45]">
                {formatTAM(brief.tam_value)}
              </dd>
            </div>
          )}

          <div className="flex items-center justify-between">
            <dt className="text-[#777D83] font-normal">Persistence</dt>
            <dd className="font-medium text-[#20252B] capitalize">
              {brief.frequency}
            </dd>
          </div>

          <div className="flex items-center justify-between">
            <dt className="text-[#777D83] font-normal">Corroboration</dt>
            <dd className="font-medium text-[#31577D] font-mono">
              {brief.fused_source_count || brief.signal_count || 1} independent signal{(brief.fused_source_count || brief.signal_count || 1) > 1 ? 's' : ''}
            </dd>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E8E2D8]/70">
            <dt className="text-[#777D83] font-normal">Published Date</dt>
            <dd className="font-normal text-[#20252B] flex items-center gap-1">
              <Calendar className="h-3 w-3 text-[#777D83]" />
              <span>
                {new Date(brief.source_date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </dd>
          </div>
        </dl>

        {/* Outbound Link */}
        {brief.source_url && (
          <div className="mt-5 pt-4 border-t border-[#E8E2D8]/70">
            <a
              href={brief.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#31577D]/20 bg-[#FAF8F5] text-xs font-medium text-[#31577D] hover:bg-[#31577D] hover:text-white transition-all duration-200"
            >
              <span>Examine Original Source</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        )}
      </div>

      {/* 3. Actions: Copy Link, Bookmark, Share */}
      <div className="rounded-xl border border-[#E8E2D8] bg-white p-5 sm:p-6 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        <h3 className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#777D83] font-medium mb-3">
          Share Intelligence
        </h3>

        <div className="space-y-2">
          {/* Copy link button */}
          <button
            type="button"
            onClick={handleCopyLink}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-xs font-medium transition-all duration-200 ${
              copied
                ? 'border-[#426B55] bg-[#426B55]/10 text-[#426B55]'
                : 'border-[#E8E2D8] hover:border-[#31577D]/50 text-[#20252B] hover:bg-[#FAF8F5]'
            }`}
          >
            <span className="flex items-center gap-2">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4 text-[#777D83]" />}
              <span>{copied ? 'Link copied to clipboard!' : 'Copy Brief Link'}</span>
            </span>
            <span className="text-[10px] font-mono text-[#777D83]">URL</span>
          </button>

          {/* Social share row */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E8E2D8] text-xs text-[#20252B] hover:border-[#31577D]/50 hover:bg-[#FAF8F5] transition-all"
            >
              <svg className="h-3.5 w-3.5 fill-[#31577D]" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>Share on X</span>
            </a>

            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E8E2D8] text-xs text-[#20252B] hover:border-[#31577D]/50 hover:bg-[#FAF8F5] transition-all"
            >
              <svg className="h-3.5 w-3.5 fill-[#31577D]" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
              <span>LinkedIn</span>
            </a>
          </div>

          {/* Bookmark action */}
          <button
            type="button"
            onClick={() => setBookmarked(!bookmarked)}
            className="w-full flex items-center justify-center gap-2 mt-2 px-3 py-2 rounded-lg border border-[#E8E2D8] text-xs text-[#777D83] hover:text-[#20252B] hover:bg-[#FAF8F5] transition-all"
          >
            <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? 'fill-[#C68B45] text-[#C68B45]' : ''}`} />
            <span>{bookmarked ? 'Bookmarked for Investigation' : 'Bookmark this Problem'}</span>
          </button>
        </div>

        {/* Verification Footer Note */}
        <div className="mt-5 pt-4 border-t border-[#E8E2D8]/70 flex items-start gap-2.5">
          <div className="w-1.5 h-1.5 rounded-full bg-[#426B55] mt-1 shrink-0" />
          <p className="text-[11px] text-[#777D83] leading-relaxed">
            Bharat Brief Intelligence dossiers are compiled using verified field news, official government proceedings, and authenticated community observations.
          </p>
        </div>
      </div>
    </aside>
  );
}
