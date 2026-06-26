import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="text-7xl mb-4">🔍</div>
        <h2
          className="text-3xl font-bold mb-3"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
        >
          Page not found
        </h2>
        <p className="text-sm text-ink-500 mb-6">
          The page you&apos;re looking for doesn&apos;t exist.
          Maybe the brief was archived or the URL has changed.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href="/briefs">
            <Button>
              <Search className="h-4 w-4" /> Browse Problems
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Go Home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
