import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface-2 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div
                className="h-8 w-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                style={{ background: 'linear-gradient(135deg, var(--brand) 0%, var(--accent) 100%)' }}
              >
                BB
              </div>
              <span className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--brand)' }}>
                Bharat Brief
              </span>
            </div>
            <p className="text-sm text-ink-500 max-w-md leading-relaxed">
              India&apos;s Open Problem Intelligence Platform. Real grassroots problems sourced
              daily from news, government data, and communities — converted into actionable
              startup briefs.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-semibold text-ink-900 mb-3" style={{ fontFamily: 'var(--font-body)' }}>Platform</h4>
            <div className="space-y-2">
              <Link href="/briefs" className="block text-sm text-ink-500 hover:text-brand transition-colors">
                Browse Problems
              </Link>
              <Link href="/api-docs" className="block text-sm text-ink-500 hover:text-brand transition-colors">
                API Documentation
              </Link>
              <Link href="/about" className="block text-sm text-ink-500 hover:text-brand transition-colors">
                About Us
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-ink-900 mb-3" style={{ fontFamily: 'var(--font-body)' }}>Sectors</h4>
            <div className="space-y-2">
              <Link href="/briefs?sector=health" className="block text-sm text-ink-500 hover:text-brand transition-colors">
                🏥 Health
              </Link>
              <Link href="/briefs?sector=agri" className="block text-sm text-ink-500 hover:text-brand transition-colors">
                🌾 Agriculture
              </Link>
              <Link href="/briefs?sector=education" className="block text-sm text-ink-500 hover:text-brand transition-colors">
                🎓 Education
              </Link>
              <Link href="/briefs?sector=water" className="block text-sm text-ink-500 hover:text-brand transition-colors">
                💧 Water
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-ink-500">
            © {new Date().getFullYear()} Bharat Brief. Built with ♥ for India.
          </p>
          <p className="text-xs text-ink-400">
            Zero cost · 100% free data sources · Open API
          </p>
        </div>
      </div>
    </footer>
  );
}
