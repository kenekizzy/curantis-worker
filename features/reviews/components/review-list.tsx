'use client';

import { useState } from 'react';
import { useReviewsQuery, useFlagReviewMutation } from '../hooks/use-reviews';

export function ReviewList() {
  const { data: reviews, isLoading } = useReviewsQuery();
  const flagMutation = useFlagReviewMutation();
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(new Set());

  if (isLoading) return <div className="h-32 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;
  if (!reviews?.length) return null;

  const handleFlag = (id: string) => {
    flagMutation.mutate(id, { onSuccess: () => setFlaggedIds((prev) => new Set(prev).add(id)) });
  };

  return (
    <div className="space-y-2">
      {reviews.map((review) => (
        <div key={review.id} className="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[--color-pending]">
              {'★'.repeat(review.rating)}
              {'☆'.repeat(5 - review.rating)}
            </span>
            <span className="text-[10px] text-[--color-text-tertiary]">{new Date(review.createdAt).toLocaleDateString()}</span>
          </div>
          {review.body && <p className="mt-1.5 text-[11px] text-[--color-text-secondary]">{review.body}</p>}

          {flaggedIds.has(review.id) ? (
            <p className="mt-1.5 text-[10px] text-[--color-text-tertiary]">Flagged for review</p>
          ) : (
            <button onClick={() => handleFlag(review.id)} className="mt-1.5 text-[10px] text-red-400">
              Flag as inappropriate
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
