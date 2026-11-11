'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function HeroSection() {
  return (
    <section
      id="overview"
      className="relative w-full h-[100dvh] min-h-[640px] flex flex-col justify-center items-center overflow-hidden"
      style={{ backgroundColor: '#1B293C' }}
    >
      {/* 1. Full-screen Generated Abstract Landscape Background */}
      <div className="absolute inset-0 w-full h-full pointer-events-none select-none">
        <Image
          src="/Abstract Blue and Sand Wave Landscape.png"
          alt="Bharat Brief — Problem Intelligence Landscape"
          fill
          priority
          quality={95}
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Subtle upper dark overlay only for optimal text contrast */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 26, 40, 0.44) 0%, rgba(16, 26, 40, 0.22) 40%, rgba(16, 26, 40, 0.0) 75%)',
          }}
        />
      </div>

      {/* 2. Main Centered Hero Content (Upper-Middle Section) */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-12 w-full flex flex-col items-center text-center -mt-4 sm:-mt-8">
        {/* Main Headline (Manrope, clamp(3.5rem, 6vw, 5.5rem), 400 weight, leading 1.05, tracking -0.055em) */}
        <h1
          className="hero-animate-title font-normal text-center text-[#F5F0E7] mx-auto max-w-[900px] mb-6 sm:mb-8"
          style={{
            fontSize: 'clamp(2.75rem, 5.5vw, 5.25rem)',
            lineHeight: 1.05,
            letterSpacing: '-0.055em',
            fontFamily: 'var(--font-manrope), sans-serif',
          }}
        >
          <span className="block">India has problems.</span>
          <span className="block">We find the opportunities.</span>
        </h1>

        {/* Supporting Description (17-19px, line-height 1.7, rgba(245, 240, 231, 0.85), max-w 700px) */}
        <p
          className="hero-animate-desc mx-auto max-w-[700px] text-[16px] sm:text-[18px] md:text-[19px] font-normal leading-[1.7] text-center mb-9 sm:mb-10 px-2"
          style={{
            color: 'rgba(245, 240, 231, 0.85)',
            fontFamily: 'var(--font-manrope), sans-serif',
          }}
        >
          Discover real-world challenges across India through news, government
          data, and communities. Explore research-backed problem briefs and
          identify opportunities worth solving.
        </p>

        {/* Primary CTA (Minimal rectangular button, #20252B background, #F5F0E7 text, 16px 28px padding) */}
        <div className="hero-animate-cta flex items-center justify-center">
          <Link
            href="/briefs"
            className="group inline-flex items-center gap-3 px-7 py-4 text-[15px] font-medium text-[#F5F0E7] bg-[#20252B] hover:bg-[#2c333b] hover:shadow-xl transition-all duration-200 rounded-none border border-white/10"
            style={{
              fontFamily: 'var(--font-manrope), sans-serif',
            }}
          >
            <span>Explore Problem Briefs</span>
            <ArrowRight className="h-4 w-4 text-[#F5F0E7] transform group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
        </div>
      </div>
    </section>
  );
}
