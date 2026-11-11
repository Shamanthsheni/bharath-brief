'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw, Compass } from 'lucide-react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // Safe serverless error logging
    if (process.env.NODE_ENV === 'development') {
      console.error('[Bharat Brief Global Error Caught]:', error);
    }
  }, [error]);

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-[#FAF8F5] text-[#20252B]">
        <main className="flex-1 min-h-[80vh] flex items-center justify-center px-4 sm:px-6 py-16">
          <div className="w-full max-w-xl mx-auto text-center">
            {/* Small system label */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#E8E2D8] bg-white text-[11px] font-mono tracking-[0.16em] uppercase text-[#777D83] mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
              <span>BHARAT BRIEF / SYSTEM RECOVERY</span>
            </div>

            {/* Subtle interrupted line graphic */}
            <div className="relative w-36 h-16 mx-auto mb-6 flex items-center justify-center">
              <svg
                className="w-full h-full text-[#C68B45]"
                viewBox="0 0 144 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <line x1="10" y1="32" x2="58" y2="32" stroke="#20252B" strokeWidth="1.2" />
                <circle cx="58" cy="32" r="2.5" fill="#C68B45" />
                <circle cx="72" cy="32" r="4" stroke="#C68B45" strokeWidth="1.5" strokeDasharray="2 2" />
                <circle cx="86" cy="32" r="2.5" fill="#C68B45" />
                <line x1="86" y1="32" x2="134" y2="32" stroke="#20252B" strokeWidth="1.2" />
              </svg>
            </div>

            {/* Editorial-style heading */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-medium text-[#20252B] tracking-tight leading-snug mb-3.5 max-w-lg mx-auto">
              An unexpected error occurred.
            </h1>

            {/* Short explanation */}
            <p className="text-sm sm:text-base text-[#777D83] leading-relaxed max-w-md mx-auto mb-8 font-normal">
              Something interrupted this experience. You can try again or return to discovering problem intelligence.
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium bg-[#20252B] text-[#FAF8F5] hover:bg-[#31577D] transition-colors duration-200 shadow-2xs w-full sm:w-auto cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Try Again</span>
              </button>

              <Link
                href="/briefs"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium border border-[#E8E2D8] bg-white text-[#20252B] hover:bg-[#FAF8F5] hover:border-[#31577D]/40 transition-colors duration-200 w-full sm:w-auto"
              >
                <Compass className="h-4 w-4" />
                <span>Explore Briefs</span>
              </Link>
            </div>

            {/* Footline */}
            <div className="mt-12 pt-8 border-t border-[#E8E2D8]/70 flex items-center justify-center gap-2 text-xs text-[#777D83]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#31577D]" />
              <span>Bharat Brief Platform Boundary Safety Shield</span>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
