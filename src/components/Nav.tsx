'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';

const centerNavLinks = [
  { href: '/#overview', label: 'Overview' },
  { href: '/briefs', label: 'Discover' },
  { href: '/#sectors', label: 'Sectors' },
  { href: '/#how-it-works', label: 'How It Works' },
  { href: '/about', label: 'About' },
];

export function Nav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const isHome = pathname === '/';
  const isFloating = !isHome || scrolledPastHero;

  useEffect(() => {
    if (!isHome) return;

    const checkScrolled = () => {
      const hero = document.getElementById('overview');
      if (hero) {
        const rect = hero.getBoundingClientRect();
        // Hero is considered scrolled past when its bottom reaches near/above the top navbar
        // or when scroll position exceeds the hero height minus top navbar offset
        const isPast = rect.bottom <= 80 || window.scrollY >= Math.max(hero.offsetHeight - 80, 200);
        setScrolledPastHero(isPast);
      } else {
        const threshold = Math.max((window.innerHeight || 600) - 80, 200);
        setScrolledPastHero(window.scrollY >= threshold);
      }
    };

    // Check immediately on mount and on first paint frame
    checkScrolled();
    const rafId = requestAnimationFrame(checkScrolled);

    // High performance scroll & resize listeners (continuous, dynamic)
    window.addEventListener('scroll', checkScrolled, { passive: true });
    window.addEventListener('resize', checkScrolled, { passive: true });

    // IntersectionObserver with automatic retry to attach once DOM is ready
    let observer: IntersectionObserver | null = null;
    let retryCount = 0;
    const maxRetries = 20;

    const tryAttachObserver = () => {
      const heroElement = document.getElementById('overview');
      if (!heroElement) {
        if (retryCount < maxRetries) {
          retryCount++;
          setTimeout(tryAttachObserver, 150);
        }
        return;
      }

      observer = new IntersectionObserver(
        ([entry]) => {
          // When hero is completely out of the upper viewport margin, switch to floating pill
          setScrolledPastHero(!entry.isIntersecting);
        },
        {
          threshold: 0,
          rootMargin: '-80px 0px 0px 0px',
        }
      );

      observer.observe(heroElement);
    };

    tryAttachObserver();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', checkScrolled);
      window.removeEventListener('resize', checkScrolled);
      if (observer) {
        observer.disconnect();
      }
    };
  }, [isHome]);

  return (
    <>
      <header
        className={`fixed inset-x-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isFloating
            ? 'top-3 sm:top-5 px-4 sm:px-6 pointer-events-none'
            : 'top-0 px-6 lg:px-12 pointer-events-auto'
        }`}
      >
        <div
          className={`mx-auto transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isFloating
              ? 'max-w-[1050px] w-full rounded-full pointer-events-auto shadow-[0_4px_24px_-4px_rgba(49,87,125,0.08),0_1px_3px_rgba(0,0,0,0.03)]'
              : 'max-w-7xl w-full rounded-none'
          }`}
          style={{
            backgroundColor: isFloating ? 'rgba(255, 255, 255, 0.78)' : 'transparent',
            backdropFilter: isFloating ? 'blur(18px) saturate(150%)' : 'none',
            WebkitBackdropFilter: isFloating ? 'blur(18px) saturate(150%)' : 'none',
            border: isFloating
              ? '1px solid rgba(49, 87, 125, 0.12)'
              : '1px solid transparent',
          }}
        >
          <div
            className={`flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isFloating
                ? 'h-16 sm:h-[68px] px-5 sm:px-7'
                : 'h-20 sm:h-24 px-0'
            }`}
          >
            {/* Left: Bharat Brief Wordmark (Manrope, Medium weight) */}
            <Link
              href="/"
              className="flex items-center group focus-visible:outline-none"
            >
              <span
                className={`font-medium tracking-tight transition-all duration-300 ${
                  isFloating
                    ? 'text-[17px] sm:text-[18px] text-[#20252B] group-hover:text-[#31577D]'
                    : 'text-lg sm:text-[19px] text-[#F5F0E7] group-hover:opacity-90'
                }`}
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                Bharat Brief
              </span>
            </Link>

            {/* Centre: Navigation Links (14px Manrope, Medium weight) */}
            <nav
              aria-label="Desktop Navigation"
              className={`hidden lg:flex items-center transition-all duration-500 ${
                isFloating ? 'gap-6 xl:gap-8' : 'gap-9'
              }`}
            >
              {centerNavLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-[14px] font-medium transition-all duration-200 tracking-normal ${
                    isFloating
                      ? 'text-[#20252B]/75 hover:text-[#20252B] hover:bg-black/[0.04] px-3 py-1.5 rounded-full'
                      : 'text-[#F5F0E7]/80 hover:text-[#F5F0E7]'
                  }`}
                  style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right: API Docs & Explore Briefs Button */}
            <div
              className={`hidden sm:flex items-center transition-all duration-500 ${
                isFloating ? 'gap-5' : 'gap-7'
              }`}
            >
              <Link
                href="/api-docs"
                className={`text-[14px] font-medium transition-colors duration-200 ${
                  isFloating
                    ? 'text-[#20252B]/80 hover:text-[#20252B]'
                    : 'text-[#F5F0E7]/85 hover:text-[#F5F0E7]'
                }`}
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                API Docs
              </Link>

              <Link
                href="/briefs"
                className={`inline-flex items-center gap-2 transition-all duration-300 font-medium ${
                  isFloating
                    ? 'px-4 sm:px-5 py-2 text-[13px] bg-[#20252B] text-[#F5F0E7] rounded-full hover:bg-[#2c333b] shadow-sm'
                    : 'px-5 py-2.5 text-[14px] text-[#F5F0E7] border border-[#F5F0E7]/35 hover:border-[#F5F0E7] hover:bg-[#F5F0E7]/10 rounded-none'
                }`}
                style={{ fontFamily: 'var(--font-manrope), sans-serif' }}
              >
                <span>Explore Briefs</span>
                <ArrowRight
                  className={`h-3.5 w-3.5 transition-colors ${
                    isFloating ? 'text-[#F5F0E7]' : 'text-[#F5F0E7]'
                  }`}
                />
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={`lg:hidden p-2 -mr-2 focus:outline-none transition-colors ${
                isFloating
                  ? 'text-[#20252B] hover:opacity-80'
                  : 'text-[#F5F0E7] hover:opacity-80'
              }`}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {/* Responsive Mobile Navigation Drawer */}
          {mobileOpen && (
            <div
              className={`lg:hidden border-t px-4 py-6 space-y-4 shadow-2xl transition-all ${
                isFloating
                  ? 'bg-white/95 backdrop-blur-2xl border-[rgba(49,87,125,0.12)] rounded-3xl mt-2'
                  : 'bg-[#16212F]/95 backdrop-blur-xl border-white/10 rounded-2xl'
              }`}
            >
              <div className="space-y-2">
                {centerNavLinks.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-3 py-2 text-[15px] font-medium rounded-lg transition-colors ${
                      isFloating
                        ? 'text-[#20252B]/85 hover:text-[#20252B] hover:bg-black/[0.05]'
                        : 'text-[#F5F0E7]/85 hover:text-[#F5F0E7] hover:bg-white/5'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div
                className={`pt-4 border-t space-y-3 ${
                  isFloating ? 'border-[rgba(49,87,125,0.1)]' : 'border-white/10'
                }`}
              >
                <Link
                  href="/api-docs"
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2 text-[14px] font-medium transition-colors ${
                    isFloating
                      ? 'text-[#20252B]/80 hover:text-[#20252B]'
                      : 'text-[#F5F0E7]/80 hover:text-[#F5F0E7]'
                  }`}
                >
                  API Docs
                </Link>

                <Link
                  href="/briefs"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-center gap-2 w-full px-5 py-3 text-[14px] font-medium transition-colors ${
                    isFloating
                      ? 'bg-[#20252B] text-[#F5F0E7] rounded-full hover:bg-[#2c333b]'
                      : 'text-[#F5F0E7] border border-[#F5F0E7]/40 hover:bg-white/10 rounded-none'
                  }`}
                >
                  <span>Explore Briefs</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Non-home route spacer so content is never obscured by the fixed nav */}
      {!isHome && <div className="h-20 sm:h-24 w-full" aria-hidden="true" />}
    </>
  );
}
