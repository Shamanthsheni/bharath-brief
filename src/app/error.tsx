'use client';

import { useEffect } from 'react';
import { ErrorView } from '@/components/ui/ErrorView';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Safe error reporting - never expose stack trace in production UI
    if (process.env.NODE_ENV === 'development') {
      console.error('[Bharat Brief Error Boundary]:', error);
    }
  }, [error]);

  return (
    <ErrorView
      code="500"
      label="BHARAT BRIEF / SYSTEM MESSAGE"
      heading="Something went wrong on our end."
      description="We encountered an unexpected problem while processing your request. Please try again shortly."
      visualType="500"
      primaryAction={{
        label: 'Try Again',
        onClick: reset,
        icon: 'retry',
      }}
      secondaryAction={{
        label: 'Return to Homepage',
        href: '/',
        icon: 'home',
      }}
    />
  );
}
