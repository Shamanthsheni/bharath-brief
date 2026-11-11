import type { Metadata } from 'next';
import { ErrorView } from '@/components/ui/ErrorView';

export const metadata: Metadata = {
  title: '500 — Server Error | Bharat Brief',
  description: 'We encountered an unexpected problem while processing your request. Please try again shortly.',
};

export default function ServerErrorPage() {
  return (
    <ErrorView
      code="500"
      label="BHARAT BRIEF / SYSTEM MESSAGE"
      heading="Something went wrong on our end."
      description="We encountered an unexpected problem while processing your request. Please try again shortly."
      visualType="500"
      primaryAction={{
        label: 'Return to Homepage',
        href: '/',
        icon: 'home',
      }}
      secondaryAction={{
        label: 'Explore Problem Briefs',
        href: '/briefs',
        icon: 'briefs',
      }}
    />
  );
}
