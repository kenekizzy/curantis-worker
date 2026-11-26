# Worker Phase 8 — Reviews & Experience Log

> Rating display · Review list · Flag abusive review · Experience log (HS only)
> **Estimated time:** ~2 days · Final worker app phase

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Reviews Query](#-step-1--reviews-query)
- [Step 2 — Rating Summary & Distribution](#-step-2--rating-summary--distribution)
- [Step 3 — Review List & Flagging](#-step-3--review-list--flagging)
- [Step 4 — Experience Log (HS Only)](#-step-4--experience-log-hs-only)
- [Step 5 — Dashboard Home Assembly](#-step-5--dashboard-home-assembly)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This final phase is intentionally lighter than the prior seven — it's a read-mostly surface showing workers their accumulated reputation. The one piece of net-new write functionality is flagging an abusive review for admin moderation. For HS users specifically, this phase also builds the experience log: a privacy-conscious history of completed bookings (service type, duration, month/year — never client names) that students can point to as a track record when they eventually register as full Healthcare Workers.

---

## 🔄 Step 1 — Reviews Query

```typescript
// features/reviews/hooks/use-reviews.ts
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface WorkerReview {
  id: string;
  bookingId: string;
  rating: number;
  body: string | null;
  createdAt: string;
}

export interface RatingSummary {
  avgRating: number;
  reviewCount: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export function useReviewsQuery() {
  return useQuery({
    queryKey: ['reviews', 'me'],
    queryFn: async () => (await apiClient.get<{ data: WorkerReview[] }>('/users/me/reviews')).data.data,
  });
}

export function useRatingSummaryQuery() {
  return useQuery({
    queryKey: ['reviews', 'summary'],
    queryFn: async () => (await apiClient.get<{ data: RatingSummary }>('/users/me/reviews/summary')).data.data,
  });
}

export function useFlagReviewMutation() {
  return useMutation({
    mutationFn: (reviewId: string) => apiClient.post(`/reviews/${reviewId}/flag`),
  });
}
```

---

## ⭐ Step 2 — Rating Summary & Distribution

```typescript
// features/reviews/components/rating-summary.tsx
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
          <p className="text-xs text-[--color-pending]">{'★'.repeat(Math.round(data.avgRating))}{'☆'.repeat(5 - Math.round(data.avgRating))}</p>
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
```

> ⚠️ **"No reviews yet" is shown explicitly, never a `0.0` rating, when `reviewCount === 0`.** This matches the exact product requirement from the client app's review story (CL-RV-01 in the original PRD) — a brand-new worker with zero reviews showing a literal "0.0 ★" reads as a bad rating to a prospective client, when the truth is simply that no data exists yet. This distinction matters enough that it's worth checking explicitly here rather than letting `avgRating` default to `0` and rendering that.

---

## 📋 Step 3 — Review List & Flagging

```typescript
// features/reviews/components/review-list.tsx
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
            <span className="text-xs text-[--color-pending]">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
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
```

> ⚠️ **A worker cannot edit or delete their own reviews — only flag them for admin moderation.** There is no edit/delete mutation in this phase by design; the review belongs to the client who wrote it, and the only lever available to a worker who disagrees with it is to flag it, which routes into the admin review moderation queue built in the admin dashboard's Phase 6. This matches backend Phase 7's data model exactly — there's no `PATCH /users/me/reviews/:id` endpoint because that capability deliberately doesn't exist.

---

## 📓 Step 4 — Experience Log (HS Only)

```typescript
// features/experience-log/hooks/use-experience-log.ts
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface ExperienceEntry {
  id: string;
  categoryName: string;
  durationHours: number;
  monthYear: string; // "June 2026" — never a specific date, never client info
}

export function useExperienceLogQuery() {
  return useQuery({
    queryKey: ['experience-log'],
    queryFn: async () => (await apiClient.get<{ data: ExperienceEntry[] }>('/users/me/experience-log')).data.data,
  });
}
```

```typescript
// features/experience-log/components/experience-log-list.tsx
'use client';

import { useAuthStore } from '@/stores/auth.store';
import { useExperienceLogQuery } from '../hooks/use-experience-log';

export function ExperienceLogList() {
  const isStudent = useAuthStore((s) => s.isStudent);
  const { data: entries, isLoading } = useExperienceLogQuery();

  if (!isStudent) return null;
  if (isLoading) return <div className="h-32 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;

  return (
    <div className="rounded-[--radius-card] border border-[--color-hs-600] bg-[--color-hs-100] p-4">
      <p className="mb-1 text-xs font-medium text-[--color-hs-900]">Experience log</p>
      <p className="mb-3 text-[11px] text-[--color-hs-900]">
        Your completed bookings build a track record you can reference when registering as a Healthcare Worker.
      </p>

      {!entries?.length ? (
        <p className="text-[11px] text-[--color-hs-900]">No completed bookings yet</p>
      ) : (
        <div className="space-y-1.5">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between rounded-md bg-white/40 px-2.5 py-1.5 text-[11px] text-[--color-hs-900]">
              <span>{entry.categoryName}</span>
              <span>{entry.durationHours}hrs · {entry.monthYear}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

> ⚠️ **The `ExperienceEntry` shape deliberately has no `clientName`, no `clientId`, and no exact date — only a service category, duration, and month/year.** This is a direct privacy enforcement matching backend Phase 7's experience log design: a student building a portfolio of "what I've done" should never be able to reconstruct "who I worked for and exactly when," since that's client-identifying information the platform's trust model doesn't permit students to retain or display. If a future backend change adds more detail to this endpoint's response, push back on surfacing it here unless it's been deliberately re-scoped at the data model level, not just exposed because it happened to be available.

---

## 🏠 Step 5 — Dashboard Home Assembly

This phase's final step pulls together the rating summary and experience log into the worker dashboard's home page, completing the app.

```typescript
// app/(dashboard)/page.tsx
import { RatingSummary } from '@/features/reviews/components/rating-summary';
import { ExperienceLogList } from '@/features/experience-log/components/experience-log-list';
import { EarningsSummary } from '@/features/earnings/components/earnings-summary';
import { JobFeedPreview } from '@/features/jobs/components/job-feed-preview';

export default function DashboardHomePage() {
  return (
    <div className="space-y-4">
      <EarningsSummary />
      <JobFeedPreview />
      <RatingSummary />
      <ExperienceLogList />
    </div>
  );
}
```

> ⚠️ **`ExperienceLogList` self-guards with `if (!isStudent) return null` inside the component itself, rather than being conditionally rendered from the parent.** This mirrors the pattern used for `CredentialsTab` and `ExamPeriodBlock` throughout this app — keeping the role check colocated with the component it gates means the dashboard home page composition above doesn't need to know or care which role is logged in; every component is responsible for its own visibility.

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/users/me/reviews` | List own reviews received |
| GET | `/users/me/reviews/summary` | Average rating + distribution |
| POST | `/reviews/:id/flag` | Flag a review for admin moderation |
| GET | `/users/me/experience-log` | Completed booking history (HS only) |

---

## ✅ Verification Checklist

- [ ] A worker with zero reviews sees "No reviews yet", never a 0.0 rating
- [ ] Rating distribution bars are proportionally sized relative to the highest-count star rating
- [ ] Flagging a review updates its UI state to "Flagged for review" without a page refresh, and a second flag attempt on the same review isn't possible
- [ ] There is no edit or delete control anywhere in the review list — confirm this is intentional, not a missing feature
- [ ] `ExperienceLogList` renders for an HS test account and returns `null` (renders nothing) for an HW test account
- [ ] Experience log entries never display a client name, client ID, or specific calendar date — only category, duration, and month/year
- [ ] Dashboard home page correctly composes all four sections without layout issues at both mobile and desktop widths

---

## ⚠️ Common Pitfalls

> **Pitfall: assuming `flaggedIds` (local component state) is the actual source of truth for whether a review has been flagged.**
> The `useState<Set<string>>` in `ReviewList` is purely an optimistic UI cue that resets if the component unmounts and remounts (e.g. navigating away and back). For a more durable solution, the `reviews` query response could include a `flaggedByMe: boolean` field from the backend, and the flag mutation could update that field via `invalidateQueries` rather than tracking it in throwaway local state. The simpler local-state approach shown here is an acceptable MVP shortcut, but flag it as a known simplification rather than mistaking it for a complete implementation.

> **Pitfall: accidentally widening the experience log's data shape "while you're in there."**
> Because this is the last phase in the app, there's a temptation to add a quick "client first name" field to make the log feel more concrete and personal. Resist this — the deliberate anonymization here isn't an oversight to fix, it's a privacy boundary established in the original PRD and backend Phase 7's data model. Any change to what this endpoint returns needs to go through the same product reasoning that established the boundary in the first place, not get casually expanded during a frontend polish pass.

---

## 🎉 All Worker & Student App Phases Complete

With this phase done, the Healthcare Worker and Healthcare Student application fully covers onboarding, profile and credential management, availability, the complete job and booking lifecycle, earnings and payouts, real-time chat, and the trust-building review/experience surfaces — all role-aware between HW and HS throughout. The next app in the build sequence is the Client app, which consumes the same backend and connects to these now-bookable, now-verified workers.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md