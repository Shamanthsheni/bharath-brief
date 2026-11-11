'use client';

import { ErrorView } from '@/components/ui/ErrorView';

export default function AccessDeniedPage() {
  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back();
    } else if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  };

  return (
    <ErrorView
      code="403"
      label="BHARAT BRIEF / ACCESS CONTROL"
      heading="You don't have access to this page."
      description="This resource is restricted or you don't have the required permissions to access it."
      visualType="403"
      primaryAction={{
        label: 'Return to Homepage',
        href: '/',
        icon: 'home',
      }}
      secondaryAction={{
        label: 'Go Back',
        onClick: handleGoBack,
        icon: 'back',
      }}
    />
  );
}
