'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Footer() {
  const pathname = usePathname();

  // Compact footer for admin section
  if (pathname?.startsWith('/admin')) {
    return (
      <footer className="border-t border-[#E8E2D8] bg-[#FAF8F5] py-6 text-xs text-[#777D83]">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-medium text-[#20252B]">Bharat Brief</span>
            <span className="text-[#D8C6AC]">/</span>
            <span className="font-mono text-[11px] text-[#777D83]">Internal Administration</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono text-[#777D83]/80">
            <span>© {new Date().getFullYear()} Bharat Brief</span>
            <span>·</span>
            <span>RESTRICTED ACCESS · AUTHORIZED RESEARCHERS ONLY</span>
          </div>
        </div>
      </footer>
    );
  }
  return (
    <footer className="border-t border-[#E8E2D8] bg-[#FAF8F5] text-[#777D83] transition-colors">
      <div className="mx-auto max-w-7xl px-6 lg:px-12 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-16">
          {/* Brand & Mission Statement */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-block group focus:outline-none">
              <span className="text-xl font-medium tracking-tight text-[#20252B] group-hover:opacity-80 transition-opacity">
                Bharat Brief
              </span>
            </Link>
            <p className="text-sm font-normal text-[#777D83] leading-relaxed max-w-sm">
              India&apos;s Open Problem Intelligence Platform. Real grassroots challenges
              sourced daily from news, government data, and communities — structured into
              research-backed startup briefs.
            </p>
            <div className="pt-2 text-xs font-mono text-[#777D83]/80">
              OPEN ACCESS · NON-PROFIT INTELLIGENCE · VERIFIED DATA
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {/* Discover */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-[0.18em] text-[#20252B] font-semibold">
                Intelligence
              </h4>
              <ul className="space-y-2.5 text-sm font-normal">
                <li>
                  <Link href="/briefs" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    Discover Briefs
                  </Link>
                </li>
                <li>
                  <Link href="/#sectors" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    Sector Explorer
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    Methodology
                  </Link>
                </li>
                <li>
                  <Link href="/api-docs" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    API Documentation
                  </Link>
                </li>
              </ul>
            </div>

            {/* Key Sectors */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-[0.18em] text-[#20252B] font-semibold">
                Sectors
              </h4>
              <ul className="space-y-2.5 text-sm font-normal">
                <li>
                  <Link href="/briefs?sector=health" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    Healthcare
                  </Link>
                </li>
                <li>
                  <Link href="/briefs?sector=agri" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    Agriculture
                  </Link>
                </li>
                <li>
                  <Link href="/briefs?sector=water" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    Water Systems
                  </Link>
                </li>
                <li>
                  <Link href="/briefs?sector=climate" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    Climate
                  </Link>
                </li>
                <li>
                  <Link href="/briefs?sector=msme" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    MSME &amp; Industry
                  </Link>
                </li>
              </ul>
            </div>

            {/* Platform & Resources */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono uppercase tracking-[0.18em] text-[#20252B] font-semibold">
                Platform
              </h4>
              <ul className="space-y-2.5 text-sm font-normal">
                <li>
                  <Link href="/about" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    About Bharat Brief
                  </Link>
                </li>
                <li>
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#777D83] hover:text-[#20252B] transition-colors"
                  >
                    GitHub Repository
                  </a>
                </li>
                <li>
                  <Link href="/api-docs" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    REST API Keys
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="text-[#777D83] hover:text-[#20252B] transition-colors">
                    Researcher Login
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-[#E8E2D8] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-normal text-[#777D83]">
          <p>© {new Date().getFullYear()} Bharat Brief. Open Problem Intelligence for India.</p>
          <p className="font-mono text-[11px] text-[#777D83]/80">
            SOURCED FROM PIB · GDELT · PARLIAMENT OF INDIA · STATE DATA
          </p>
        </div>
      </div>
    </footer>
  );
}
