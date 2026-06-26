'use client';

import { Button } from '@/components/ui/Button';
import { RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">😵</div>
        <h2
          className="text-2xl font-bold mb-3"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--ink-900)' }}
        >
          Something went wrong
        </h2>
        <p className="text-sm text-ink-500 mb-6">
          {error.message || "We hit an unexpected error. Please try again."}
        </p>
        <Button onClick={reset}>
          <RefreshCw className="h-4 w-4" /> Try Again
        </Button>
      </div>
    </div>
  );
}
