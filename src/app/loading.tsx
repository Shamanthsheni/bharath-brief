import { BriefGrid } from '@/components/BriefGrid';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <BriefGrid briefs={[]} loading={true} skeletonCount={12} />
    </div>
  );
}
