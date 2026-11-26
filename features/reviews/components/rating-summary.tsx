'use client';

import { useRatingSummaryQuery } from '../hooks/use-reviews';

export function RatingSummary() {
  const { data, isLoading } = useRatingSummaryQuery();

  if (isLoading) return <div className="h-24 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;
  if (!data || data.reviewCount === 0) {
    return (
      <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-4 text-center">
        <p className="text-xs text-[--color-text-secondary]">No reviews yet</p>
      </div>
    );
  }

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <div className="mb-3 flex items-center gap-3">
        <span className="text-2xl font-medium text-[--color-pending]">{data.avgRating.toFixed(1)}</span>
        <div>
          <p className="text-xs text-[--color-pending]">
            {'★'.repeat(Math.round(data.avgRating))}
            {'☆'.repeat(5 - Math.round(data.avgRating))}
          </p>
          <p className="text-[11px] text-[--color-text-secondary]">{data.reviewCount} reviews</p>
        </div>
      </div>

      {([5, 4, 3, 2, 1] as const).map((star) => {
        const count = data.distribution[star] ?? 0;
        const pct = data.reviewCount > 0 ? (count / data.reviewCount) * 100 : 0;
        return (
          <div key={star} className="mb-1 flex items-center gap-2 text-[11px]">
            <span className="w-3 text-[--color-text-secondary]">{star}</span>
            <div className="h-1.5 flex-1 rounded-full bg-[--color-background-tertiary]">
              <div className="h-1.5 rounded-full bg-[--color-pending]" style={{ width: `${pct}%` }} />
            </div>
            <span className="w-6 text-right text-[--color-text-secondary]">{count}</span>
          </div>
        );
      })}
    </div>
  );
}
