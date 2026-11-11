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
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-[#182332]/85 backdrop-blur-md border-b border-white/10'
          : isHome
          ? 'bg-transparent border-transparent'
          : 'bg-[#182332] border-b border-white/10'
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="flex h-20 sm:h-24 items-center justify-between">
          {/* Left: Bharat Brief Wordmark (Manrope, Medium weight) */}
          <Link
            href="/"
            className="flex items-center group focus-visible:outline-none"
          >
            <span className="text-lg sm:text-[19px] font-medium text-[#F5F0E7] tracking-tight group-hover:opacity-90 transition-opacity">
              Bharat Brief
            </span>
          </Link>

          {/* Centre: Navigation Links (14px Manrope, Medium weight, Generous spacing) */}
          <nav
            aria-label="Desktop Navigation"
            className="hidden lg:flex items-center gap-9"
          >
            {centerNavLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[14px] font-medium text-[#F5F0E7]/80 hover:text-[#F5F0E7] transition-colors duration-200 tracking-normal"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right: API Docs & Explore Briefs Button */}
          <div className="hidden sm:flex items-center gap-7">
            <Link
              href="/api-docs"
              className="text-[14px] font-medium text-[#F5F0E7]/85 hover:text-[#F5F0E7] transition-colors duration-200"
            >
              API Docs
            </Link>

            <Link
              href="/briefs"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-medium text-[#F5F0E7] border border-[#F5F0E7]/35 hover:border-[#F5F0E7] hover:bg-[#F5F0E7]/10 transition-all duration-200"
            >
              <span>Explore Briefs</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#F5F0E7]" />
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 -mr-2 text-[#F5F0E7] hover:opacity-80 focus:outline-none"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Responsive Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#16212F]/95 backdrop-blur-xl px-4 py-6 space-y-4 shadow-2xl">
            <div className="space-y-2">
              {centerNavLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 text-[15px] font-medium text-[#F5F0E7]/85 hover:text-[#F5F0E7] hover:bg-white/5 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <Link
                href="/api-docs"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 text-[14px] font-medium text-[#F5F0E7]/80 hover:text-[#F5F0E7]"
              >
                API Docs
              </Link>

              <Link
                href="/briefs"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 w-full px-5 py-3 text-[14px] font-medium text-[#F5F0E7] border border-[#F5F0E7]/40 hover:bg-white/10 transition-colors"
              >
                <span>Explore Briefs</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
