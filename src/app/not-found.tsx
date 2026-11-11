import type { Metadata } from 'next';
import { ErrorView } from '@/components/ui/ErrorView';

export const metadata: Metadata = {
  title: '404 — Page Not Found | Bharat Brief',
  description: "The page you're looking for may have moved, been removed, or never existed.",
};

export default function NotFound() {
  return (
    <ErrorView
      code="404"
      label="BHARAT BRIEF / SYSTEM MESSAGE"
      heading="This page couldn't be found."
      description="The page you're looking for may have moved, been removed, or never existed."
      visualType="404"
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
