# Worker Phase 3 — Profile & Credentials

> Profile editing · Avatar upload · Credential management (HW) · Verification status tracking
> **Estimated time:** ~2 days

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Profile Query & Mutation](#-step-1--profile-query--mutation)
- [Step 2 — Profile Form](#-step-2--profile-form)
- [Step 3 — Verification Status Card](#-step-3--verification-status-card)
- [Step 4 — Credential Management (HW Only)](#-step-4--credential-management-hw-only)
- [Step 5 — Profile Preview](#-step-5--profile-preview)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

The onboarding wizard from Phase 2 gets a worker through the minimum required setup. This phase builds the ongoing profile management experience — editing the bio, skills, rate, and photo at any time, and the credential management screen that lets HW users add, view, and track the status of professional certifications, including the 60/30-day expiry reminder system from backend Phase 4.

---

## 🔄 Step 1 — Profile Query & Mutation

```typescript
// features/profile/hooks/use-profile.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface WorkerProfile {
  fullName: string;
  bio: string | null;
  hourlyRate: number;
  state: string;
  lga: string;
  languages: string[];
  skills: string[];
  avatarUrl: string | null;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
}

export function useProfileQuery() {
  return useQuery({
    queryKey: ['profile', 'me'],
    queryFn: async () => (await apiClient.get<{ data: WorkerProfile }>('/users/me/profile')).data.data,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: Partial<WorkerProfile>) => apiClient.put('/users/me/profile', dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile', 'me'] }),
  });
}
```

> ⚠️ **`hourlyRate` here is a plain Naira number, not kobo.** The component layer never touches `hourlyRateKobo` directly — that conversion happens exclusively inside the backend's `ProfilesService.upsertWorkerProfile` from backend Phase 3. Sending a Naira value and trusting the backend's `BigInt(Math.round(value * 100))` conversion is the correct division of responsibility established back then; don't reintroduce kobo math on the frontend.

---

## ✏️ Step 2 — Profile Form

```typescript
// features/profile/components/profile-form.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect } from 'react';
import { useProfileQuery, useUpdateProfileMutation } from '../hooks/use-profile';
import { AvatarUpload } from './avatar-upload';
import { SkillsEditor } from './skills-editor';

const schema = z.object({
  fullName: z.string().min(2),
  bio: z.string().max(500).optional(),
  hourlyRate: z.coerce.number().min(500, 'Minimum rate is ₦500/hr'),
  state: z.string().min(1),
  lga: z.string().min(1),
  languages: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
});

type FormValues = z.infer<typeof schema>;

export function ProfileForm() {
  const { data: profile, isLoading } = useProfileQuery();
  const updateMutation = useUpdateProfileMutation();
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    if (profile) reset(profile);
  }, [profile, reset]);

  if (isLoading) return <ProfileFormSkeleton />;

  return (
    <form onSubmit={handleSubmit((data) => updateMutation.mutate(data))} className="max-w-md">
      <AvatarUpload currentUrl={profile?.avatarUrl ?? null} />

      <label className="mb-1 mt-3 block text-xs text-[--color-text-secondary]">Full name</label>
      <input {...register('fullName')} className="mb-3 w-full rounded-md border px-2.5 py-1.5 text-xs" />

      <label className="mb-1 block text-xs text-[--color-text-secondary]">Bio</label>
      <textarea {...register('bio')} rows={3} maxLength={500}
                className="mb-3 w-full rounded-md border px-2.5 py-1.5 text-xs" />

      <label className="mb-1 block text-xs text-[--color-text-secondary]">Hourly rate (₦)</label>
      <input {...register('hourlyRate')} type="number" className="mb-1 w-full rounded-md border px-2.5 py-1.5 text-xs" />
      {errors.hourlyRate && <p className="mb-2 text-[11px] text-red-400">{errors.hourlyRate.message}</p>}

      <SkillsEditor skills={watch('skills') ?? []} onChange={(skills) => setValue('skills', skills)} />

      <button type="submit" disabled={updateMutation.isPending}
              className="mt-4 w-full rounded-md bg-[--color-hw-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
        {updateMutation.isPending ? 'Saving...' : 'Save profile'}
      </button>
    </form>
  );
}

function ProfileFormSkeleton() {
  return <div className="h-64 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;
}
```

> ⚠️ **The `useEffect` resetting the form from `profile` data only fires once `isLoading` resolves to `false` and `profile` is defined.** This is the standard React Hook Form pattern for syncing server data into an uncontrolled form — without it, the form would render uninitialized fields the moment the component mounts, before the TanStack Query fetch has resolved, leading to a brief flash of empty inputs that then snap to populated values.

---

## 🪪 Step 3 — Verification Status Card

```typescript
// features/verification/components/verification-status-card.tsx
'use client';

import { useProfileQuery } from '@/features/profile/hooks/use-profile';

const STATUS_CONFIG = {
  PENDING: { label: 'Under review', color: 'bg-[--color-pending]/20 text-[--color-pending]' },
  VERIFIED: { label: 'Verified', color: 'bg-[--color-verified]/20 text-[--color-verified]' },
  REJECTED: { label: 'Action required', color: 'bg-red-900/30 text-red-400' },
  SUSPENDED: { label: 'Suspended', color: 'bg-red-900/30 text-red-400' },
};

export function VerificationStatusCard() {
  const { data: profile } = useProfileQuery();
  if (!profile) return null;

  const config = STATUS_CONFIG[profile.verificationStatus];

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium">Verification status</span>
        <span className={`rounded-full px-2 py-0.5 text-[10px] ${config.color}`}>{config.label}</span>
      </div>
      {profile.verificationStatus === 'VERIFIED' && (
        <p className="mt-2 text-[11px] text-[--color-text-secondary]">
          Your profile is fully verified and visible in search results.
        </p>
      )}
      {profile.verificationStatus === 'REJECTED' && (
        <p className="mt-2 text-[11px] text-red-400">
          Your submission needs attention — check your verification page for details.
        </p>
      )}
    </div>
  );
}
```

---

## 📜 Step 4 — Credential Management (HW Only)

```typescript
// features/verification/hooks/use-credentials.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface Credential {
  id: string;
  title: string;
  issuingBody: string;
  licenceNumber: string | null;
  expiresAt: string | null;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';
}

export function useCredentialsQuery() {
  return useQuery({
    queryKey: ['credentials'],
    queryFn: async () => (await apiClient.get<{ data: Credential[] }>('/verification/credentials')).data.data,
  });
}

export function useSubmitCredentialMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: Omit<Credential, 'id' | 'status'>) => apiClient.post('/verification/credentials', dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credentials'] }),
  });
}

export function useDeleteCredentialMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/verification/credentials/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credentials'] }),
  });
}
```

```typescript
// features/verification/components/credential-card.tsx
'use client';

import { Credential, useDeleteCredentialMutation } from '../hooks/use-credentials';
import { differenceInDays } from 'date-fns';

const STATUS_COLOR = {
  PENDING: 'bg-[--color-pending]/20 text-[--color-pending]',
  VERIFIED: 'bg-[--color-verified]/20 text-[--color-verified]',
  REJECTED: 'bg-red-900/30 text-red-400',
  EXPIRED: 'bg-red-900/30 text-red-400',
};

export function CredentialCard({ credential }: { credential: Credential }) {
  const deleteMutation = useDeleteCredentialMutation();
  const daysToExpiry = credential.expiresAt ? differenceInDays(new Date(credential.expiresAt), new Date()) : null;

  return (
    <div className="mb-2 rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium">{credential.title}</p>
          <p className="text-[11px] text-[--color-text-secondary]">{credential.issuingBody}</p>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] ${STATUS_COLOR[credential.status]}`}>{credential.status}</span>
      </div>

      {daysToExpiry !== null && daysToExpiry <= 60 && daysToExpiry > 0 && (
        <p className="mt-1.5 text-[11px] text-[--color-pending]">Expires in {daysToExpiry} days — renew soon</p>
      )}

      {credential.status === 'PENDING' && (
        <button onClick={() => deleteMutation.mutate(credential.id)} className="mt-1.5 text-[11px] text-red-400">
          Remove
        </button>
      )}
    </div>
  );
}
```

> ⚠️ **The "Remove" button only renders for `PENDING` credentials, matching the backend's rule exactly.** Backend Phase 4's `deleteCredential` service throws a `BadRequestException` if the credential has already moved past `PENDING` — hiding the button for non-pending credentials is a direct UI reflection of that rule, not an arbitrary frontend decision.

> ⚠️ **The 60-day expiry warning is computed client-side from `expiresAt`, independent of the backend's BullMQ reminder jobs.** Backend Phase 4 schedules email/SMS reminders at 60 and 30 days out via the `verification` queue, but this in-app banner is a separate, always-current visual cue — recalculated on every render rather than relying on a stale flag, the same pattern used for the admin dispute SLA badge in the admin dashboard's Phase 4.

---

## 👁️ Step 5 — Profile Preview

```typescript
// features/profile/components/profile-preview.tsx
'use client';

import { useProfileQuery } from '../hooks/use-profile';

export function ProfilePreview() {
  const { data: profile } = useProfileQuery();
  if (!profile) return null;

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <p className="mb-2 text-[10px] uppercase tracking-wide text-[--color-text-tertiary]">Preview — how clients see this</p>
      <div className="flex items-start gap-3">
        <div className="h-12 w-12 rounded-full bg-[--color-background-tertiary]" />
        <div>
          <p className="text-sm font-medium">{profile.fullName}</p>
          <p className="text-[11px] text-[--color-text-secondary]">{profile.bio}</p>
          <p className="mt-1 text-xs font-medium text-[--color-verified]">₦{profile.hourlyRate.toLocaleString()}/hr</p>
        </div>
      </div>
    </div>
  );
}
```

> ⚠️ **The preview component must never show `institution` or `gradYear` even though it's available in the parent profile data for HS users.** This mirrors the backend's `getPublicProfile` selector from backend Phase 3, which deliberately excludes those fields from anything a client can see — the preview's entire purpose is to show the worker exactly what's public, so it must enforce the same exclusion the backend does, not just trust that the backend strips it elsewhere.

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/users/me/profile` | Get own profile |
| PUT | `/users/me/profile` | Update profile |
| POST | `/users/me/avatar` | Get presigned avatar upload URL |
| GET | `/verification/identity/status` | Check identity verification status |
| GET | `/verification/credentials` | List own credentials (HW only) |
| POST | `/verification/credentials` | Submit a credential (HW only) |
| DELETE | `/verification/credentials/:id` | Remove a pending credential |

---

## ✅ Verification Checklist

- [ ] Profile form pre-fills correctly from existing data once the query resolves
- [ ] Submitting an hourly rate below ₦500 shows the Zod validation error and blocks submission
- [ ] Saving the profile triggers a query invalidation and the updated data reflects immediately without a manual refresh
- [ ] Verification status card shows the correct colour and message for each of the four possible statuses
- [ ] Credential list correctly hides the "Remove" button for `VERIFIED` and `REJECTED` credentials
- [ ] A credential expiring in 45 days shows the orange "expires soon" banner; one expiring in 90 days does not
- [ ] Profile preview never renders `institution` or `gradYear` for a logged-in HS user, even though that data exists in the underlying query response

---

## ⚠️ Common Pitfalls

> **Pitfall: trusting TanStack Query's cache to always reflect the latest backend state without invalidation.**
> Every mutation in this phase calls `queryClient.invalidateQueries` on success. Skipping this for a "minor" mutation (like the credential delete) leaves the UI showing stale data until the next natural refetch trigger (window focus, staleTime expiry) — which can be confusing when a user expects an immediate visual confirmation that their action worked.

> **Pitfall: re-implementing the kobo conversion on the frontend "just to display a preview correctly."**
> If a developer is tempted to multiply `hourlyRate * 100` somewhere in this phase's components to "match what the backend expects," that's a sign the form is sending the wrong shape. The backend's DTO from Phase 3 expects a plain Naira number under the `hourlyRate` key — verify the network payload directly if a save silently fails or behaves oddly.

---

## ➡️ Next Phase

Move to **Worker Phase 4 — Availability Calendar**, which builds the weekly schedule editor and date-blocking UI that determines when this now-complete profile is actually bookable.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md