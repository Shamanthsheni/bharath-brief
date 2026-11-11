'use client';

import { ErrorView } from '@/components/ui/ErrorView';

export default function ServiceUnavailablePage() {
  const handleRetry = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <ErrorView
      code="503"
      heading="We're temporarily unavailable."
      description="Bharat Brief is currently unable to process your request. Please try again in a little while."
      visualType="503"
      primaryAction={{
        label: 'Retry',
        onClick: handleRetry,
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
