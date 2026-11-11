import Link from 'next/link';
import { ArrowLeft, ArrowRight, RefreshCw, Compass } from 'lucide-react';

interface ActionConfig {
  label: string;
  href?: string;
  onClick?: () => void;
  icon?: 'home' | 'briefs' | 'retry' | 'back';
}

interface ErrorViewProps {
  code?: string | number;
  label?: string;
  heading: string;
  description: string;
  primaryAction: ActionConfig;
  secondaryAction?: ActionConfig;
  visualType?: '404' | '500' | '403' | '503' | 'generic';
}

export function ErrorView({
  code,
  label = 'BHARAT BRIEF / SYSTEM MESSAGE',
  heading,
  description,
  primaryAction,
  secondaryAction,
  visualType = 'generic',
}: ErrorViewProps) {
  // Render visual element based on error type
  const renderVisual = () => {
    switch (visualType) {
      case '404':
        return (
          <div className="relative w-36 h-20 mx-auto mb-6 flex items-center justify-center">
            {/* Minimal broken-grid graphic */}
            <svg
              className="w-full h-full text-[#31577D]/25"
              viewBox="0 0 144 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <line x1="12" y1="20" x2="132" y2="20" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="12" y1="40" x2="52" y2="40" stroke="#31577D" strokeWidth="1.5" />
              <circle cx="52" cy="40" r="3" fill="#31577D" />
              <line x1="92" y1="40" x2="132" y2="40" stroke="#31577D" strokeWidth="1.5" />
              <circle cx="92" cy="40" r="3" fill="#31577D" />
              <line x1="12" y1="60" x2="132" y2="60" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="32" y1="8" x2="32" y2="72" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="72" y1="8" x2="72" y2="28" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
              <line x1="72" y1="52" x2="72" y2="72" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
              <line x1="112" y1="8" x2="112" y2="72" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
            </svg>
          </div>
        );

      case '500':
        return (
          <div className="relative w-36 h-16 mx-auto mb-6 flex items-center justify-center">
            {/* Minimal interrupted signal line */}
            <svg
              className="w-full h-full text-[#C68B45]"
              viewBox="0 0 144 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <line x1="10" y1="32" x2="58" y2="32" stroke="#20252B" strokeWidth="1.2" />
              <circle cx="58" cy="32" r="2.5" fill="#C68B45" />
              {/* Gap with subtle warning node */}
              <circle cx="72" cy="32" r="4" stroke="#C68B45" strokeWidth="1.5" strokeDasharray="2 2" />
              <circle cx="86" cy="32" r="2.5" fill="#C68B45" />
              <line x1="86" y1="32" x2="134" y2="32" stroke="#20252B" strokeWidth="1.2" />
              <line x1="58" y1="20" x2="58" y2="44" stroke="#E8E2D8" strokeWidth="1" />
              <line x1="86" y1="20" x2="86" y2="44" stroke="#E8E2D8" strokeWidth="1" />
            </svg>
          </div>
        );

      case '403':
        return (
          <div className="relative w-28 h-16 mx-auto mb-6 flex items-center justify-center">
            {/* Minimal keyhole/access restriction glyph */}
            <svg
              className="w-12 h-12 text-[#31577D]"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="10" y="20" width="28" height="22" rx="2" stroke="currentColor" strokeWidth="1.5" fill="#FAF8F5" />
              <path d="M16 20V14C16 9.58172 19.5817 6 24 6C28.4183 6 32 9.58172 32 14V20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="24" cy="29" r="2.5" fill="currentColor" />
              <line x1="24" y1="31.5" x2="24" y2="36" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </div>
        );

      case '503':
        return (
          <div className="relative w-36 h-16 mx-auto mb-6 flex items-center justify-center">
            {/* Minimal pulse status wave */}
            <svg
              className="w-full h-full text-[#C68B45]"
              viewBox="0 0 144 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 32H44L52 18L64 46L76 22L84 32H132"
                stroke="#C68B45"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="132" cy="32" r="3" fill="#C68B45" className="animate-pulse" />
            </svg>
          </div>
        );

      default:
        return (
          <div className="w-12 h-[1px] bg-[#E8E2D8] mx-auto mb-6" />
        );
    }
  };

  const renderButton = (action: ActionConfig, isPrimary: boolean) => {
    const baseClasses = isPrimary
      ? 'inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium bg-[#20252B] text-[#FAF8F5] hover:bg-[#31577D] transition-colors duration-200 shadow-2xs w-full sm:w-auto'
      : 'inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium border border-[#E8E2D8] bg-white text-[#20252B] hover:bg-[#FAF8F5] hover:border-[#31577D]/40 transition-colors duration-200 w-full sm:w-auto';

    const getIcon = () => {
      switch (action.icon) {
        case 'home':
          return <ArrowLeft className="h-4 w-4" />;
        case 'briefs':
          return <Compass className="h-4 w-4" />;
        case 'retry':
          return <RefreshCw className="h-4 w-4" />;
        case 'back':
          return <ArrowLeft className="h-4 w-4" />;
        default:
          return <ArrowRight className="h-4 w-4" />;
      }
    };

    if (action.onClick) {
      return (
        <button key={action.label} type="button" onClick={action.onClick} className={baseClasses}>
          {getIcon()}
          <span>{action.label}</span>
        </button>
      );
    }

    return (
      <Link key={action.label} href={action.href || '/'} className={baseClasses}>
        {getIcon()}
        <span>{action.label}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-[72vh] flex items-center justify-center px-4 sm:px-6 py-16 sm:py-24">
      <div className="w-full max-w-xl mx-auto text-center">
        {/* 1. Small uppercase label */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E8E2D8] bg-white text-[11px] font-mono tracking-[0.16em] uppercase text-[#777D83] mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[#31577D]" />
          <span>{label}</span>
        </div>

        {/* 2. Large lightweight error code (if present) */}
        {code && (
          <div
            className="text-7xl sm:text-8xl lg:text-9xl font-extralight tracking-tight text-[#20252B]/15 leading-none select-none mb-3"
            style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
          >
            {code}
          </div>
        )}

        {/* Visual Line Graphic */}
        {renderVisual()}

        {/* 3. Clear editorial-style heading */}
        <h1
          className="text-2xl sm:text-3xl lg:text-4xl font-medium text-[#20252B] tracking-tight leading-snug mb-3.5 max-w-lg mx-auto"
          style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
        >
          {heading}
        </h1>

        {/* 4. Short explanation */}
        <p className="text-sm sm:text-base text-[#777D83] leading-relaxed max-w-md mx-auto mb-8 font-normal">
          {description}
        </p>

        {/* 5 & 6. Primary and secondary actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {renderButton(primaryAction, true)}
          {secondaryAction && renderButton(secondaryAction, false)}
        </div>

        {/* Subtle reassuring footline */}
        <div className="mt-12 pt-8 border-t border-[#E8E2D8]/70 flex items-center justify-center gap-2 text-xs text-[#777D83]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#426B55]" />
          <span>Bharat Brief Intelligence Platform · Status: Verified</span>
        </div>
      </div>
    </div>
  );
}
