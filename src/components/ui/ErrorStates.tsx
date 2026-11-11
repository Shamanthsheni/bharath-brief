import Link from 'next/link';
import {
  SearchX,
  RotateCcw,
  Compass,
  KeyRound,
  Clock,
  ExternalLink
} from 'lucide-react';

/* ──────────────────────────────────────────────────────────
   1. Empty Search Results State
   ────────────────────────────────────────────────────────── */
interface EmptySearchStateProps {
  onClearFilters?: () => void;
  className?: string;
}

export function EmptySearchState({ onClearFilters, className = '' }: EmptySearchStateProps) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-[#E8E2D8] bg-white/70 py-16 px-6 text-center max-w-xl mx-auto my-6 ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-[#31577D]/8 text-[#31577D] flex items-center justify-center mx-auto mb-4">
        <SearchX className="h-5 w-5" />
      </div>

      <h3
        className="text-xl sm:text-2xl font-medium text-[#20252B] tracking-tight mb-2"
        style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
      >
        No problems found matching your search.
      </h3>

      <p className="text-sm text-[#777D83] max-w-md mx-auto leading-relaxed mb-6 font-normal">
        Try adjusting your keywords, sector, or location filters to discover other verified signals across India.
      </p>

      {onClearFilters ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#20252B] text-[#FAF8F5] hover:bg-[#31577D] transition-colors shadow-2xs cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Clear Filters</span>
        </button>
      ) : (
        <Link
          href="/briefs"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#20252B] text-[#FAF8F5] hover:bg-[#31577D] transition-colors shadow-2xs"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Clear Filters</span>
        </Link>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
   2. No Published Briefs State
   ────────────────────────────────────────────────────────── */
interface EmptyBriefsStateProps {
  sectorName?: string;
  className?: string;
}

export function EmptyBriefsState({ sectorName, className = '' }: EmptyBriefsStateProps) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-[#E8E2D8] bg-white/70 py-16 px-6 text-center max-w-xl mx-auto my-6 ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-[#C68B45]/10 text-[#C68B45] flex items-center justify-center mx-auto mb-4">
        <Compass className="h-5 w-5" />
      </div>

      <h3
        className="text-xl sm:text-2xl font-medium text-[#20252B] tracking-tight mb-2"
        style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
      >
        No problem briefs are available here yet.
      </h3>

      <p className="text-sm text-[#777D83] max-w-md mx-auto leading-relaxed mb-6 font-normal">
        {sectorName
          ? `We are currently synthesizing and corroborating new field reports in ${sectorName}.`
          : 'Our intelligence pipeline is continuously processing new signals from news, government portals, and community testimony.'}
      </p>

      <Link
        href="/briefs"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#20252B] text-[#FAF8F5] hover:bg-[#31577D] transition-colors shadow-2xs"
      >
        <Compass className="h-4 w-4" />
        <span>Explore All Briefs</span>
      </Link>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
   3. API Authentication Error State
   ────────────────────────────────────────────────────────── */
interface ApiAuthErrorStateProps {
  className?: string;
  docsUrl?: string;
}

export function ApiAuthErrorState({ className = '', docsUrl = '/api-docs' }: ApiAuthErrorStateProps) {
  return (
    <div
      className={`rounded-xl border border-[#B91C1C]/20 bg-[#B91C1C]/5 p-6 sm:p-7 text-left max-w-xl mx-auto my-6 ${className}`}
    >
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-lg bg-[#B91C1C]/10 text-[#B91C1C] flex items-center justify-center shrink-0">
          <KeyRound className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-mono tracking-wider uppercase text-[#B91C1C] font-semibold">
              Authentication Error
            </span>
            <span className="text-[#E8E2D8]">·</span>
            <span className="text-[11px] font-mono text-[#777D83]">HTTP 401</span>
          </div>

          <h3
            className="text-base sm:text-lg font-medium text-[#20252B] mb-2"
            style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
          >
            Your API key is missing, invalid, or no longer active.
          </h3>

          <p className="text-xs sm:text-sm text-[#777D83] leading-relaxed mb-4">
            Include a valid token in the <code className="px-1.5 py-0.5 rounded bg-white border border-[#E8E2D8] font-mono text-xs text-[#20252B]">X-API-Key</code> request header. You can generate or refresh credentials in the developer portal.
          </p>

          <Link
            href={docsUrl}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#31577D] hover:underline"
          >
            <span>View API Documentation</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────
   4. Rate Limit Exceeded State
   ────────────────────────────────────────────────────────── */
interface RateLimitExceededStateProps {
  resetTime?: string;
  limit?: number;
  className?: string;
}

export function RateLimitExceededState({
  resetTime = 'midnight UTC',
  limit,
  className = '',
}: RateLimitExceededStateProps) {
  return (
    <div
      className={`rounded-xl border border-[#C68B45]/30 bg-[#C68B45]/5 p-6 sm:p-7 text-left max-w-xl mx-auto my-6 ${className}`}
    >
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-lg bg-[#C68B45]/15 text-[#C68B45] flex items-center justify-center shrink-0">
          <Clock className="h-5 w-5" />
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-mono tracking-wider uppercase text-[#C68B45] font-semibold">
              Quota Limit Reached
            </span>
            <span className="text-[#E8E2D8]">·</span>
            <span className="text-[11px] font-mono text-[#777D83]">HTTP 429</span>
          </div>

          <h3
            className="text-base sm:text-lg font-medium text-[#20252B] mb-2"
            style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
          >
            You&apos;ve reached the request limit for your current API tier.
          </h3>

          <p className="text-xs sm:text-sm text-[#777D83] leading-relaxed mb-4">
            {limit ? `Your tier allows up to ${limit} requests per day. ` : 'Your account has exceeded its allocated request quota. '}
            {resetTime && (
              <span>
                Usage counters automatically reset at <strong className="text-[#20252B] font-medium">{resetTime}</strong>.
              </span>
            )}
          </p>

          <div className="flex items-center gap-4 text-xs font-medium">
            <Link
              href="/api-docs"
              className="inline-flex items-center gap-1.5 text-[#31577D] hover:underline"
            >
              <span>View API Documentation</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
