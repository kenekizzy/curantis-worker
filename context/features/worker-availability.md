# Worker Phase 4 — Availability Calendar

> Weekly schedule editor · Date blocks · Exam period block (HS) · Pause toggle · Draft state management
> **Estimated time:** ~3 days

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Availability Zustand Store](#-step-1--availability-zustand-store)
- [Step 2 — Availability Queries & Mutations](#-step-2--availability-queries--mutations)
- [Step 3 — Weekly Schedule Editor](#-step-3--weekly-schedule-editor)
- [Step 4 — Date Block Picker & Exam Period (HS)](#-step-4--date-block-picker--exam-period-hs)
- [Step 5 — Availability Pause Toggle](#-step-5--availability-pause-toggle)
- [Step 6 — Unsaved Changes Bar](#-step-6--unsaved-changes-bar)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

Availability is the gate that determines whether a worker is bookable at all. This phase introduces a pattern unique among this app's features: a Zustand store holding **draft** edits that don't persist to the backend until explicitly saved, with an unsaved-changes warning bar. By the end, a worker can set a recurring weekly schedule, block out specific dates, students can add an exam period block, and anyone can fully pause their availability with one toggle.

---

## 🗂️ Step 1 — Availability Zustand Store

```typescript
// stores/availability.store.ts
import { create } from 'zustand';

export interface AvailabilitySlot {
  dayOfWeek: number; // 0 = Sunday, 6 = Saturday
  startTime: string; // "08:00"
  endTime: string;   // "18:00"
}

export interface AvailabilityBlock {
  id: string;
  startDate: string;
  endDate: string;
  reason: string | null;
}

interface AvailabilityState {
  slots: AvailabilitySlot[];
  blocks: AvailabilityBlock[];
  draftSlots: AvailabilitySlot[];
  hasChanges: boolean;
  isPaused: boolean;
  setSlots: (slots: AvailabilitySlot[]) => void;
  setBlocks: (blocks: AvailabilityBlock[]) => void;
  updateDraft: (slots: AvailabilitySlot[]) => void;
  discardDraft: () => void;
  setPaused: (v: boolean) => void;
}

export const useAvailabilityStore = create<AvailabilityState>()((set, get) => ({
  slots: [],
  blocks: [],
  draftSlots: [],
  hasChanges: false,
  isPaused: false,
  setSlots: (slots) => set({ slots, draftSlots: slots, hasChanges: false }),
  setBlocks: (blocks) => set({ blocks }),
  updateDraft: (slots) => set({ draftSlots: slots, hasChanges: true }),
  discardDraft: () => set({ draftSlots: get().slots, hasChanges: false }),
  setPaused: (v) => set({ isPaused: v }),
}));
```

> ⚠️ **`draftSlots` and `slots` are deliberately separate fields, not the same array referenced twice.** The calendar UI in Step 3 reads and writes only `draftSlots` — `slots` stays untouched until a successful save mutation calls `setSlots` again, which simultaneously syncs `draftSlots` back to match and resets `hasChanges` to `false`. This is what makes "discard changes" a trivial, instant operation rather than requiring a network refetch to undo local edits.

---

## 🔄 Step 2 — Availability Queries & Mutations

```typescript
// features/availability/hooks/use-availability.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAvailabilityStore } from '@/stores/availability.store';
import { useEffect } from 'react';

export function useAvailabilityQuery() {
  const setSlots = useAvailabilityStore((s) => s.setSlots);
  const setBlocks = useAvailabilityStore((s) => s.setBlocks);

  const query = useQuery({
    queryKey: ['availability'],
    queryFn: async () => (await apiClient.get('/availability')).data.data,
  });

  useEffect(() => {
    if (query.data) {
      setSlots(query.data.slots);
      setBlocks(query.data.blocks);
    }
  }, [query.data, setSlots, setBlocks]);

  return query;
}

export function useSaveScheduleMutation() {
  const queryClient = useQueryClient();
  const draftSlots = useAvailabilityStore((s) => s.draftSlots);
  const setSlots = useAvailabilityStore((s) => s.setSlots);

  return useMutation({
    mutationFn: () => apiClient.put('/availability', { slots: draftSlots }),
    onSuccess: () => {
      setSlots(draftSlots);
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}

export function useAddBlockMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: { startDate: string; endDate: string; reason?: string }) =>
      apiClient.post('/availability/blocks', dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['availability'] }),
  });
}

export function useTogglePauseMutation() {
  const queryClient = useQueryClient();
  const setPaused = useAvailabilityStore((s) => s.setPaused);

  return useMutation({
    mutationFn: (isAvailable: boolean) => apiClient.patch('/availability/pause', { isAvailable }),
    onSuccess: (_, isAvailable) => {
      setPaused(!isAvailable);
      queryClient.invalidateQueries({ queryKey: ['profile', 'me'] });
    },
  });
}
```

> ⚠️ **`useAvailabilityQuery`'s `useEffect` syncing server data into the Zustand store only fires when `query.data` changes — it will not overwrite in-progress draft edits on a re-render.** This is intentional: TanStack Query may refetch in the background (e.g. on window focus) while a worker is mid-edit on the calendar, and that refetch must not silently discard unsaved local changes. If you need to handle the edge case of a genuinely stale draft after a long idle period, that's a deliberate product decision to add later, not an accident to fix here.

---

## 📅 Step 3 — Weekly Schedule Editor

```typescript
// features/availability/components/weekly-schedule-editor.tsx
'use client';

import { useAvailabilityStore } from '@/stores/availability.store';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function WeeklyScheduleEditor() {
  const draftSlots = useAvailabilityStore((s) => s.draftSlots);
  const updateDraft = useAvailabilityStore((s) => s.updateDraft);

  const toggleDay = (dayOfWeek: number) => {
    const exists = draftSlots.some((s) => s.dayOfWeek === dayOfWeek);
    if (exists) {
      updateDraft(draftSlots.filter((s) => s.dayOfWeek !== dayOfWeek));
    } else {
      updateDraft([...draftSlots, { dayOfWeek, startTime: '08:00', endTime: '18:00' }]);
    }
  };

  const updateTime = (dayOfWeek: number, field: 'startTime' | 'endTime', value: string) => {
    updateDraft(draftSlots.map((s) => (s.dayOfWeek === dayOfWeek ? { ...s, [field]: value } : s)));
  };

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <div className="mb-3 flex flex-wrap gap-1.5">
        {DAYS.map((label, dayOfWeek) => {
          const active = draftSlots.some((s) => s.dayOfWeek === dayOfWeek);
          return (
            <button key={dayOfWeek} onClick={() => toggleDay(dayOfWeek)}
                    className={`rounded-md px-2.5 py-1 text-xs ${active ? 'border border-[--color-hw-600] text-[--color-hw-600]' : 'border border-[--color-border-secondary] text-[--color-text-secondary]'}`}>
              {label}
            </button>
          );
        })}
      </div>

      {draftSlots
        .slice()
        .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
        .map((slot) => (
          <div key={slot.dayOfWeek} className="mb-1.5 flex items-center gap-2 text-xs">
            <span className="w-9">{DAYS[slot.dayOfWeek]}</span>
            <input type="time" value={slot.startTime} onChange={(e) => updateTime(slot.dayOfWeek, 'startTime', e.target.value)}
                   className="rounded-md border px-2 py-1" />
            <span>to</span>
            <input type="time" value={slot.endTime} onChange={(e) => updateTime(slot.dayOfWeek, 'endTime', e.target.value)}
                   className="rounded-md border px-2 py-1" />
          </div>
        ))}
    </div>
  );
}
```

> ⚠️ **Every interaction here calls `updateDraft`, never a direct mutation.** The save button (built in Step 6) is the single point where `draftSlots` actually reaches the backend via `useSaveScheduleMutation`. This separation is what makes the conflict-detection error from backend Phase 4 (rejecting a schedule change that would remove a day with a confirmed booking) surface as a clean, single error at save time rather than a confusing mid-edit interruption.

---

## 🚫 Step 4 — Date Block Picker & Exam Period (HS)

```typescript
// features/availability/components/date-block-picker.tsx
'use client';

import { useState } from 'react';
import { useAddBlockMutation } from '../hooks/use-availability';

export function DateBlockPicker() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const addBlockMutation = useAddBlockMutation();

  const submit = () => {
    addBlockMutation.mutate({ startDate, endDate, reason: reason || undefined }, {
      onSuccess: () => { setStartDate(''); setEndDate(''); setReason(''); },
    });
  };

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <p className="mb-2 text-xs font-medium">Block dates</p>
      <div className="mb-2 grid grid-cols-2 gap-2">
        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="rounded-md border px-2 py-1 text-xs" />
        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="rounded-md border px-2 py-1 text-xs" />
      </div>
      <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason (optional)"
             className="mb-2 w-full rounded-md border px-2 py-1 text-xs" />
      {addBlockMutation.isError && (
        <p className="mb-2 text-[11px] text-red-400">This date range overlaps a confirmed booking</p>
      )}
      <button onClick={submit} disabled={!startDate || !endDate || addBlockMutation.isPending}
              className="w-full rounded-md border border-[--color-border-secondary] py-1.5 text-xs disabled:opacity-50">
        Add block
      </button>
    </div>
  );
}
```

```typescript
// features/availability/components/exam-period-block.tsx
'use client';

import { useAuthStore } from '@/stores/auth.store';
import { DateBlockPicker } from './date-block-picker';

export function ExamPeriodBlock() {
  const isStudent = useAuthStore((s) => s.isStudent);
  if (!isStudent) return null;

  return (
    <div className="mt-3 rounded-[--radius-card] border border-[--color-hs-600] bg-[--color-hs-100] p-3">
      <p className="mb-1 text-xs font-medium text-[--color-hs-900]">Exam period</p>
      <p className="mb-2 text-[11px] text-[--color-hs-900]">Block your calendar during exams — new requests won't reach you.</p>
      <DateBlockPicker />
    </div>
  );
}
```

> ⚠️ **`ExamPeriodBlock` reuses `DateBlockPicker` rather than building a parallel form.** Functionally, an exam period block is just an `AvailabilityBlock` with a student-friendly framing — backend Phase 4's schema doesn't distinguish a "vacation block" from an "exam block" structurally, so there's no reason for the frontend to maintain two separate components doing the same mutation.

> ⚠️ **The error message shown on `addBlockMutation.isError` is a generic frontend string, not the backend's actual error message.** For this specific case it's acceptable because the backend's `addBlock` service in Phase 4 only has one realistic failure mode (booking conflict) — but if the backend error catalogue ever expands this endpoint's possible errors, switch to surfacing `error.response.data.error.message` directly instead of hardcoding the overlap-specific text.

---

## ⏸️ Step 5 — Availability Pause Toggle

```typescript
// features/availability/components/availability-toggle.tsx
'use client';

import { useAvailabilityStore } from '@/stores/availability.store';
import { useTogglePauseMutation } from '../hooks/use-availability';

export function AvailabilityToggle() {
  const isPaused = useAvailabilityStore((s) => s.isPaused);
  const toggleMutation = useTogglePauseMutation();

  return (
    <div className="flex items-center justify-between rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
      <div>
        <p className="text-xs font-medium">Accepting new requests</p>
        <p className="text-[11px] text-[--color-text-secondary]">
          {isPaused ? 'You are paused — clients cannot find or book you' : 'You are visible in search and bookable'}
        </p>
      </div>
      <button onClick={() => toggleMutation.mutate(isPaused)}
              className={`h-5 w-9 rounded-full p-0.5 transition-colors ${!isPaused ? 'bg-[--color-hw-600]' : 'bg-[--color-background-tertiary]'}`}>
        <div className={`h-4 w-4 rounded-full bg-white transition-transform ${!isPaused ? 'translate-x-4' : ''}`} />
      </button>
    </div>
  );
}
```

> ⚠️ **Pausing immediately removes the worker from search results, per backend Phase 4's unconditional `isAvailable: true` filter.** This toggle has a real, instant effect — there's no "are you sure?" confirmation here because pausing is fully reversible with a second click, unlike the destructive actions in the admin dashboard that require the `ConfirmDialogComponent` pattern. The asymmetry is deliberate: reversible actions don't need friction, irreversible ones do.

---

## 📋 Step 6 — Unsaved Changes Bar

```typescript
// features/availability/components/unsaved-changes-bar.tsx
'use client';

import { useAvailabilityStore } from '@/stores/availability.store';
import { useSaveScheduleMutation } from '../hooks/use-availability';

export function UnsavedChangesBar() {
  const hasChanges = useAvailabilityStore((s) => s.hasChanges);
  const discardDraft = useAvailabilityStore((s) => s.discardDraft);
  const saveMutation = useSaveScheduleMutation();

  if (!hasChanges) return null;

  return (
    <div className="sticky bottom-0 flex items-center justify-between rounded-[--radius-card] border border-[--color-pending] bg-[--color-pending]/10 p-3">
      <span className="text-xs text-[--color-pending]">You have unsaved schedule changes</span>
      <div className="flex gap-2">
        <button onClick={discardDraft} className="rounded-md border border-[--color-border-secondary] px-2.5 py-1 text-xs">
          Discard
        </button>
        <button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}
                className="rounded-md bg-[--color-hw-600] px-2.5 py-1 text-xs text-white disabled:opacity-50">
          {saveMutation.isPending ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </div>
  );
}
```

```typescript
// app/(dashboard)/availability/page.tsx
import { WeeklyScheduleEditor } from '@/features/availability/components/weekly-schedule-editor';
import { DateBlockPicker } from '@/features/availability/components/date-block-picker';
import { ExamPeriodBlock } from '@/features/availability/components/exam-period-block';
import { AvailabilityToggle } from '@/features/availability/components/availability-toggle';
import { UnsavedChangesBar } from '@/features/availability/components/unsaved-changes-bar';

export default function AvailabilityPage() {
  return (
    <div className="space-y-3">
      <AvailabilityToggle />
      <WeeklyScheduleEditor />
      <DateBlockPicker />
      <ExamPeriodBlock />
      <UnsavedChangesBar />
    </div>
  );
}
```

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/availability` | Get own recurring availability + blocks |
| PUT | `/availability` | Replace full weekly availability |
| POST | `/availability/blocks` | Add a date-specific block |
| DELETE | `/availability/blocks/:id` | Remove a date block |
| PATCH | `/availability/pause` | Toggle full availability pause |

---

## ✅ Verification Checklist

- [ ] Toggling a day on/off in the weekly editor updates `draftSlots` without calling the API
- [ ] Editing a time input updates only that day's slot in the draft, leaving other days untouched
- [ ] The unsaved changes bar appears the moment any draft edit is made and disappears immediately after a successful save
- [ ] "Discard" reverts the calendar to the last saved state instantly, with no network call
- [ ] Saving a schedule that conflicts with a confirmed booking surfaces the backend's 400 error clearly to the user
- [ ] `ExamPeriodBlock` renders only for HS users — confirm by checking both an HW and HS test account
- [ ] Adding a date block that overlaps a confirmed booking shows the error message and does not optimistically add the block to the UI
- [ ] Toggling availability pause immediately reflects in the toggle's visual state and (separately, via the worker's own search visibility check) removes the worker from search results

---

## ⚠️ Common Pitfalls

> **Pitfall: calling `setSlots` (which resets `hasChanges`) from inside the draft-editing functions instead of only from the query sync effect and the save mutation's `onSuccess`.**
> If `toggleDay` or `updateTime` accidentally call `setSlots` instead of `updateDraft`, the unsaved-changes bar will never appear because `hasChanges` gets reset on every keystroke. Double-check that every interactive editing function in Step 3 calls `updateDraft`, never `setSlots` directly.

> **Pitfall: forgetting that `useAvailabilityQuery`'s sync effect can fire during an active edit session if TanStack Query refetches in the background.**
> Walk through this scenario explicitly: a worker is mid-edit with unsaved changes, switches to another browser tab, comes back 10 minutes later. TanStack Query's `refetchOnWindowFocus` (enabled by default per Worker Phase 1's `queryClient` config) refetches `/availability`, which could call `setSlots` and silently overwrite the user's in-progress draft if the effect dependency array isn't scoped carefully. Given the current implementation only calls `setSlots` when `query.data` reference changes, and the user's draft lives in a separate field, this is handled — but it's worth tracing through deliberately rather than assuming.

---

## ➡️ Next Phase

Move to **Worker Phase 5 — Job Feed & Booking Lifecycle**, which is the first phase where this now-correctly-configured availability actually determines what booking requests reach the worker.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md