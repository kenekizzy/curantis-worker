# Worker Phase 5 — Job Feed & Booking Lifecycle

> Real-time job feed · Accept/decline · Start/complete · HS category restriction enforcement
> **Estimated time:** ~3 days · The most complex phase in this app

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Job Feed Store & Socket Bridge](#-step-1--job-feed-store--socket-bridge)
- [Step 2 — Job Feed Query (TanStack + Socket Hybrid)](#-step-2--job-feed-query-tanstack--socket-hybrid)
- [Step 3 — Job Request Card & Category Restriction](#-step-3--job-request-card--category-restriction)
- [Step 4 — Accept / Decline with Response Countdown](#-step-4--accept--decline-with-response-countdown)
- [Step 5 — Bookings Dashboard (Tabs)](#-step-5--bookings-dashboard-tabs)
- [Step 6 — Start / Complete Job](#-step-6--start--complete-job)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

This is where the worker app earns its keep — receiving live booking requests, responding within the 2-hour window from backend Phase 5, and managing the full start-to-complete job lifecycle. The job feed uses a hybrid pattern: TanStack Query for the initial load and 30-second background poll as a safety net, with Socket.io pushing new requests instantly the moment they're created, so a worker never has to wait up to 30 seconds to see a fresh request.

---

## 🗂️ Step 1 — Job Feed Store & Socket Bridge

```typescript
// stores/job-feed.store.ts
import { create } from 'zustand';

interface JobFeedState {
  selectedJobId: string | null;
  selectJob: (id: string | null) => void;
}

export const useJobFeedStore = create<JobFeedState>()((set) => ({
  selectedJobId: null,
  selectJob: (id) => set({ selectedJobId: id }),
}));
```

```typescript
// providers/socket-provider.tsx
'use client';

import { createContext, useContext, useEffect, useRef, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth.store';
import { useNotificationStore } from '@/stores/notification.store';

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: ReactNode }) {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!accessToken) return;

    const socket = io(`${process.env.NEXT_PUBLIC_WS_URL}/chat`, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });
    socketRef.current = socket;

    socket.on('booking:request', (booking) => {
      queryClient.setQueryData(['jobs', 'pending'], (old: any) => {
        if (!old) return old;
        const firstPage = old.pages[0];
        return {
          ...old,
          pages: [{ ...firstPage, data: [booking, ...firstPage.data] }, ...old.pages.slice(1)],
        };
      });
      useNotificationStore.getState().addNotification({
        id: booking.id,
        type: 'BOOKING_REQUEST',
        title: 'New booking request',
        body: `${booking.category.name} · ${booking.scheduledStart}`,
      });
    });

    const heartbeat = setInterval(() => socket.emit('chat:heartbeat'), 60_000);

    return () => {
      clearInterval(heartbeat);
      socket.disconnect();
    };
  }, [accessToken, queryClient]);

  return <SocketContext.Provider value={socketRef.current}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
```

> ⚠️ **The socket directly mutates the TanStack Query cache via `queryClient.setQueryData`, rather than dispatching to a Zustand store.** This is a deliberate divergence from how chat state is handled in Worker Phase 7 — job feed data is fundamentally server state (it's a list of bookings, the same data `useJobFeed`'s query fetches), so pushing the live update directly into the query cache keeps a single source of truth. Don't duplicate this data into a parallel Zustand store; that would create exactly the kind of dual-state-source bug TanStack Query exists to prevent.

---

## 🔄 Step 2 — Job Feed Query (TanStack + Socket Hybrid)

```typescript
// features/jobs/hooks/use-job-feed.ts
import { useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface JobRequest {
  id: string;
  category: { id: string; name: string; isRestricted: boolean };
  scheduledStart: string;
  durationHours: number;
  totalAmountKobo: string;
  careAddress: string;
  clientFirstName: string;
  createdAt: string;
}

export function useJobFeed() {
  return useInfiniteQuery({
    queryKey: ['jobs', 'pending'],
    queryFn: async ({ pageParam }) =>
      (await apiClient.get('/bookings', { params: { status: 'PENDING', cursor: pageParam } })).data,
    getNextPageParam: (lastPage) => lastPage.meta?.next_cursor,
    initialPageParam: undefined as string | undefined,
    refetchInterval: 30_000, // Safety net — socket should make this rarely necessary
  });
}
```

> ⚠️ **`refetchInterval: 30_000` is a safety net, not the primary delivery mechanism.** If the Socket.io connection drops (network blip, backend gateway restart) without the worker noticing, this poll guarantees the job feed is never more than 30 seconds stale. Don't remove this thinking the socket alone is sufficient — sockets fail silently more often than HTTP polls do, and a missed booking request directly costs the worker income.

---

## 🃏 Step 3 — Job Request Card & Category Restriction

```typescript
// features/jobs/utils/check-category-allowed.ts
export function isCategoryAllowed(category: { isRestricted: boolean }, isStudent: boolean): boolean {
  return !(category.isRestricted && isStudent);
}
```

```typescript
// features/jobs/components/job-request-card.tsx
'use client';

import { JobRequest } from '../hooks/use-job-feed';
import { useAuthStore } from '@/stores/auth.store';
import { isCategoryAllowed } from '../utils/check-category-allowed';
import { ResponseCountdown } from './response-countdown';
import { RestrictedCategoryNotice } from '@/components/shared/restricted-category-notice';

export function JobRequestCard({ job, onSelect }: { job: JobRequest; onSelect: (id: string) => void }) {
  const isStudent = useAuthStore((s) => s.isStudent);
  const allowed = isCategoryAllowed(job.category, isStudent);

  return (
    <div className={`mb-2 rounded-[--radius-card] border border-[--color-border-tertiary] p-3 ${!allowed ? 'pointer-events-none opacity-50' : ''}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium">
          {job.category.name}
          {!allowed && <span className="ml-1.5 rounded-full bg-red-900/30 px-2 py-0.5 text-[10px] text-red-400">Restricted</span>}
        </span>
        <span className="text-xs font-medium text-[--color-earning]">₦{(+job.totalAmountKobo / 100).toLocaleString()}</span>
      </div>
      <p className="mt-1 text-[11px] text-[--color-text-secondary]">
        {new Date(job.scheduledStart).toLocaleString()} · {job.durationHours}hrs
      </p>

      {!allowed ? (
        <RestrictedCategoryNotice />
      ) : (
        <div className="mt-2 flex items-center justify-between">
          <button onClick={() => onSelect(job.id)} className="rounded-md bg-[--color-hw-600] px-2.5 py-1 text-xs text-white">
            View &amp; respond
          </button>
          <ResponseCountdown createdAt={job.createdAt} />
        </div>
      )}
    </div>
  );
}
```

> ⚠️ **`isCategoryAllowed` is a pure function used purely for UX — disabling the card and graying it out — never the actual enforcement.** Backend Phase 5's `BookingsService.create` and the `accept` flow independently reject restricted-category bookings for HS users with a 403. If this frontend check were somehow bypassed (browser devtools, a bug), the backend still blocks it. This mirrors the exact same dual-layer pattern as `*hasRole` in the admin dashboard.

---

## ⏱️ Step 4 — Accept / Decline with Response Countdown

```typescript
// features/jobs/components/response-countdown.tsx
'use client';

import { useState, useEffect } from 'react';
import { differenceInSeconds, addHours } from 'date-fns';

export function ResponseCountdown({ createdAt }: { createdAt: string }) {
  const deadline = addHours(new Date(createdAt), 2);
  const [secondsLeft, setSecondsLeft] = useState(() => differenceInSeconds(deadline, new Date()));

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft(differenceInSeconds(deadline, new Date()));
    }, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  if (secondsLeft <= 0) return <span className="text-[11px] text-red-400">Expired</span>;

  const minutes = Math.floor(secondsLeft / 60);
  const isUrgent = minutes < 15;

  return (
    <span className={`text-[11px] ${isUrgent ? 'text-red-400' : 'text-[--color-pending]'}`}>
      {minutes}min to respond
    </span>
  );
}
```

```typescript
// features/jobs/hooks/use-job-actions.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function useAcceptBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, message }: { id: string; message?: string }) =>
      apiClient.patch(`/bookings/${id}/accept`, { message }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs', 'pending'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useDeclineBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      apiClient.patch(`/bookings/${id}/decline`, { reason }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs', 'pending'] }),
  });
}
```

```typescript
// features/jobs/components/job-detail-drawer.tsx
'use client';

import { useState } from 'react';
import { JobRequest } from '../hooks/use-job-feed';
import { useAcceptBooking, useDeclineBooking } from '../hooks/use-job-actions';

export function JobDetailDrawer({ job, onClose }: { job: JobRequest; onClose: () => void }) {
  const [message, setMessage] = useState('');
  const acceptMutation = useAcceptBooking();
  const declineMutation = useDeclineBooking();

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <h2 className="mb-1 text-sm font-medium">{job.category.name}</h2>
      <p className="mb-3 text-xs text-[--color-text-secondary]">{job.careAddress}</p>

      <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Optional message to client"
                className="mb-3 w-full rounded-md border px-2.5 py-1.5 text-xs" rows={2} />

      <div className="flex gap-2">
        <button onClick={() => acceptMutation.mutate({ id: job.id, message }, { onSuccess: onClose })}
                disabled={acceptMutation.isPending}
                className="flex-1 rounded-md bg-[--color-hw-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
          Accept
        </button>
        <button onClick={() => declineMutation.mutate({ id: job.id }, { onSuccess: onClose })}
                disabled={declineMutation.isPending}
                className="flex-1 rounded-md border border-[--color-border-secondary] py-1.5 text-xs">
          Decline
        </button>
      </div>
    </div>
  );
}
```

---

## 📑 Step 5 — Bookings Dashboard (Tabs)

```typescript
// features/bookings/hooks/use-bookings.ts
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function useBookingsQuery(status?: string) {
  return useQuery({
    queryKey: ['bookings', status],
    queryFn: async () => (await apiClient.get('/bookings', { params: { status } })).data.data,
  });
}
```

```typescript
// features/bookings/components/bookings-tabs.tsx
'use client';

import { useState } from 'react';
import { useBookingsQuery } from '../hooks/use-bookings';
import { BookingCard } from './booking-card';

const TABS = [
  { label: 'Upcoming', status: 'CONFIRMED' },
  { label: 'Active', status: 'IN_PROGRESS' },
  { label: 'Completed', status: 'COMPLETED' },
  { label: 'Cancelled', status: 'CANCELLED' },
];

export function BookingsTabs() {
  const [activeTab, setActiveTab] = useState(TABS[0].status);
  const { data: bookings, isLoading } = useBookingsQuery(activeTab);

  return (
    <div>
      <div className="mb-3 flex gap-1 border-b border-[--color-border-tertiary]">
        {TABS.map((tab) => (
          <button key={tab.status} onClick={() => setActiveTab(tab.status)}
                  className={`border-b-2 px-3 py-1.5 text-xs ${activeTab === tab.status ? 'border-[--color-hw-600] text-[--color-hw-600]' : 'border-transparent text-[--color-text-secondary]'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? <BookingsSkeleton /> : bookings?.map((b: any) => <BookingCard key={b.id} booking={b} />)}
    </div>
  );
}

function BookingsSkeleton() {
  return <div className="h-32 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;
}
```

---

## ▶️ Step 6 — Start / Complete Job

```typescript
// features/bookings/components/start-job-button.tsx
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { differenceInMinutes } from 'date-fns';

export function StartJobButton({ booking }: { booking: { id: string; scheduledStart: string } }) {
  const queryClient = useQueryClient();
  const minutesUntilStart = differenceInMinutes(new Date(booking.scheduledStart), new Date());

  const startMutation = useMutation({
    mutationFn: () => apiClient.patch(`/bookings/${booking.id}/start`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });

  const handleStart = () => {
    if (minutesUntilStart > 30) {
      if (!confirm(`This booking starts in ${minutesUntilStart} minutes. Start early anyway?`)) return;
    }
    startMutation.mutate();
  };

  return (
    <button onClick={handleStart} disabled={startMutation.isPending}
            className="rounded-md bg-[--color-active] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50">
      {startMutation.isPending ? 'Starting...' : 'Start job'}
    </button>
  );
}
```

```typescript
// features/bookings/components/complete-job-button.tsx
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useState } from 'react';

export function CompleteJobButton({ bookingId }: { bookingId: string }) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);

  const completeMutation = useMutation({
    mutationFn: () => apiClient.patch(`/bookings/${bookingId}/complete`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });

  if (confirming) {
    return (
      <div className="flex gap-2">
        <button onClick={() => completeMutation.mutate()} className="rounded-md bg-[--color-hw-600] px-2.5 py-1 text-xs text-white">
          Confirm complete
        </button>
        <button onClick={() => setConfirming(false)} className="rounded-md border px-2.5 py-1 text-xs">Cancel</button>
      </div>
    );
  }

  return (
    <button onClick={() => setConfirming(true)} disabled={completeMutation.isPending}
            className="rounded-md bg-[--color-hw-600] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50">
      Complete job
    </button>
  );
}
```

> ⚠️ **Completing a booking is irreversible from the worker's side and triggers the 24-hour escrow countdown from backend Phase 6 — it deserves the lightweight inline confirmation shown here, even if it's less heavyweight than the admin dashboard's full `ConfirmDialogComponent` pattern.** The asymmetry is intentional: this is a worker confirming their own routine action, not an admin taking a consequential action on someone else's behalf, so a simpler two-button inline confirm is proportionate.

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/bookings` | List own bookings (filtered by status) |
| GET | `/bookings/:id` | Single booking detail |
| PATCH | `/bookings/:id/accept` | Accept a booking request |
| PATCH | `/bookings/:id/decline` | Decline a booking request |
| PATCH | `/bookings/:id/start` | Mark booking as started |
| PATCH | `/bookings/:id/complete` | Mark booking as completed |

WebSocket events consumed: `booking:request` (new job pushed live), `chat:heartbeat` (presence keep-alive, shared with Worker Phase 7).

---

## ✅ Verification Checklist

- [ ] A new booking created from the client app (or via direct API call in another tab) appears in the worker's job feed within roughly 1 second via the socket push, without waiting for the 30-second poll
- [ ] The response countdown correctly counts down from 2 hours and turns red under 15 minutes remaining
- [ ] A restricted-category job request shown to an HS test account is visually disabled and shows `RestrictedCategoryNotice`, with no way to click through to accept
- [ ] Accepting a job removes it from the pending feed and it appears under the "Upcoming" tab
- [ ] Starting a job more than 30 minutes before `scheduledStart` triggers the confirm dialog; starting within 30 minutes does not
- [ ] Completing a job requires the two-step inline confirmation and, after confirming, the booking moves to the "Completed" tab
- [ ] Disconnecting the worker's network (simulate via devtools) for 35+ seconds, then reconnecting, results in the job feed still being current within moments of the next 30-second poll firing — confirming the safety net actually works

---

## ⚠️ Common Pitfalls

> **Pitfall: forgetting to invalidate both `['jobs', 'pending']` and `['bookings']` after accept/decline.**
> Accepting a job needs to remove it from the pending feed AND make it appear in the bookings dashboard's "Upcoming" tab. Invalidating only one of these two query keys leaves the UI in a confusing half-updated state — the job vanishes from the feed but doesn't yet show up where the worker expects to find it next.

> **Pitfall: mutating the TanStack Query cache directly from the socket handler in a way that doesn't match the exact shape `useInfiniteQuery` expects.**
> The `queryClient.setQueryData` call in Step 1 manually constructs an object matching the `{ pages: [...], pageParams: [...] }` shape TanStack Query's infinite query machinery expects internally. If this shape drifts even slightly from what `useInfiniteQuery` produces naturally, the UI can silently stop rendering new items or throw a runtime error on the next render. Test this path explicitly, not just the normal fetch path.

---

## ➡️ Next Phase

Move to **Worker Phase 6 — Earnings & Bank Accounts**, which surfaces the financial outcome of every completed booking lifecycle built in this phase.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md