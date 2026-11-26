# Worker Phase 2 — Authentication & Onboarding

> NextAuth v5 · Role-selector registration · OTP · Google OAuth · Onboarding wizard
> **Estimated time:** ~3 days · Every later phase depends on this

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — NextAuth v5 Configuration](#-step-1--nextauth-v5-configuration)
- [Step 2 — Auth Sync Hook (NextAuth ↔ Zustand)](#-step-2--auth-sync-hook-nextauth--zustand)
- [Step 3 — Registration with Role Selector](#-step-3--registration-with-role-selector)
- [Step 4 — OTP Verification](#-step-4--otp-verification)
- [Step 5 — Onboarding Wizard](#-step-5--onboarding-wizard)
- [Step 6 — Route Middleware](#-step-6--route-middleware)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

Workers and students register through the same form with a role selector branching the flow — students additionally provide institution, field of study, and graduation year. By the end of this phase, a new user can register, verify via OTP, complete a multi-step onboarding wizard (profile setup → identity verification → role-specific step), and land on the dashboard with their session correctly synced into the Zustand auth store from Phase 1.

---

## 🔐 Step 1 — NextAuth v5 Configuration

```bash
npm install next-auth@beta
```

```typescript
// auth.ts
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import Google from 'next-auth/providers/google';
import { apiClient } from '@/lib/api-client';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: { identifier: {}, password: {} },
      authorize: async (credentials) => {
        const res = await apiClient.post('/auth/login', credentials);
        const { accessToken, user } = res.data.data;
        return { ...user, accessToken };
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = (user as any).accessToken;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      session.user.role = token.role as string;
      return session;
    },
  },
  pages: { signIn: '/login' },
});
```

```typescript
// app/api/auth/[...nextauth]/route.ts
import { handlers } from '@/auth';
export const { GET, POST } = handlers;
```

> ⚠️ **The `Credentials` provider's `authorize` callback calls the NestJS backend directly, not a separate frontend auth system.** NextAuth here is acting as a session-management layer wrapping the backend's own JWT issuance from backend Phase 2 — the backend remains the single source of truth for who's allowed to log in. NextAuth's own session cookie is a Next.js-side concern (managing the React session), entirely separate from the backend's access/refresh token pair, which still get attached to API calls exactly as built in Worker Phase 1.

---

## 🔄 Step 2 — Auth Sync Hook (NextAuth ↔ Zustand)

```typescript
// features/auth/hooks/use-auth-sync.ts
'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useAuthStore } from '@/stores/auth.store';

export function useAuthSync() {
  const { data: session, status } = useSession();
  const setCredentials = useAuthStore((s) => s.setCredentials);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  useEffect(() => {
    if (status === 'authenticated' && session?.accessToken) {
      setCredentials(
        { id: session.user.id, email: session.user.email ?? null, phone: null, role: session.user.role as 'hw' | 'hs' },
        session.accessToken,
      );
    } else if (status === 'unauthenticated') {
      clearAuth();
    }
  }, [session, status, setCredentials, clearAuth]);
}
```

```typescript
// app/(dashboard)/layout.tsx
'use client';

import { useAuthSync } from '@/features/auth/hooks/use-auth-sync';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  useAuthSync();
  return <div>{children}</div>;
}
```

> ⚠️ **`useAuthSync` runs once at the dashboard layout level, not scattered across individual pages.** Calling it redundantly in multiple components doesn't break anything functionally (the effect is idempotent), but centralizing it at the layout boundary keeps the sync logic in one obvious place — exactly the same principle as the Socket.io connection lifecycle from the admin and backend chat phases.

---

## 📝 Step 3 — Registration with Role Selector

```typescript
// features/auth/components/register-form.tsx
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiClient } from '@/lib/api-client';
import { useRouter } from 'next/navigation';

const schema = z.object({
  fullName: z.string().min(2),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  password: z.string().min(8).regex(/^(?=.*[A-Z])(?=.*\d).+$/, 'Must include an uppercase letter and a number'),
  role: z.enum(['hw', 'hs']),
  institution: z.string().optional(),
  gradYear: z.coerce.number().optional(),
  fieldOfStudy: z.string().optional(),
}).refine((data) => data.role !== 'hs' || (data.institution && data.gradYear && data.fieldOfStudy), {
  message: 'Students must provide institution, graduation year, and field of study',
  path: ['institution'],
});

type FormValues = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<'hw' | 'hs'>('hw');
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'hw' },
  });

  const selectRole = (role: 'hw' | 'hs') => {
    setSelectedRole(role);
    setValue('role', role);
  };

  const onSubmit = async (data: FormValues) => {
    const res = await apiClient.post('/auth/register', data);
    router.push(`/register/verify-otp?identifier=${encodeURIComponent(data.email ?? data.phone!)}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm">
      <div className="mb-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => selectRole('hw')}
                className={`rounded-lg border p-3 text-center text-xs ${selectedRole === 'hw' ? 'border-[--color-hw-600] bg-[--color-hw-100] text-[--color-hw-900]' : 'border-[--color-border-secondary]'}`}>
          Healthcare Worker
        </button>
        <button type="button" onClick={() => selectRole('hs')}
                className={`rounded-lg border p-3 text-center text-xs ${selectedRole === 'hs' ? 'border-[--color-hs-600] bg-[--color-hs-100] text-[--color-hs-900]' : 'border-[--color-border-secondary]'}`}>
          Healthcare Student
        </button>
      </div>

      <input {...register('fullName')} placeholder="Full name" className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs" />
      <input {...register('email')} placeholder="Email" className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs" />
      <input {...register('password')} type="password" placeholder="Password" className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs" />

      {selectedRole === 'hs' && (
        <>
          <input {...register('institution')} placeholder="Institution" className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs" />
          <input {...register('fieldOfStudy')} placeholder="Field of study" className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs" />
          <input {...register('gradYear')} type="number" placeholder="Graduation year" className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs" />
        </>
      )}

      {errors.institution && <p className="mb-2 text-[11px] text-red-400">{errors.institution.message}</p>}

      <button type="submit" disabled={isSubmitting} className="w-full rounded-md bg-[--color-hw-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
        {isSubmitting ? 'Creating account...' : 'Continue'}
      </button>
    </form>
  );
}
```

> ⚠️ **The Zod `.refine()` validates the HS-specific required fields client-side, but the backend's `ProfilesService.upsertWorkerProfile` from backend Phase 3 enforces the identical rule independently.** Never treat this frontend validation as sufficient on its own — it exists purely to give the student a fast, friendly error before a round trip, not as the actual data integrity guarantee.

---

## 🔢 Step 4 — OTP Verification

```typescript
// app/(auth)/register/verify-otp/page.tsx
'use client';

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';

export default function VerifyOtpPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const identifier = searchParams.get('identifier')!;
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const verify = async () => {
    try {
      await apiClient.post('/auth/otp/verify', { identifier, code });
      router.push('/onboarding');
    } catch {
      setError('Invalid or expired code');
    }
  };

  const resend = () => apiClient.post('/auth/otp/resend', { identifier });

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="w-full max-w-sm">
        <h1 className="mb-1 text-lg font-medium">Verify your account</h1>
        <p className="mb-4 text-xs text-[--color-text-secondary]">We sent a 6-digit code to {identifier}</p>
        <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={6}
               className="mb-2 w-full rounded-md border px-2.5 py-2 text-center text-lg tracking-widest" />
        {error && <p className="mb-2 text-[11px] text-red-400">{error}</p>}
        <button onClick={verify} className="mb-2 w-full rounded-md bg-[--color-hw-600] py-1.5 text-xs font-medium text-white">
          Verify
        </button>
        <button onClick={resend} className="w-full text-center text-[11px] text-[--color-text-secondary]">
          Resend code
        </button>
      </div>
    </div>
  );
}
```

---

## 🪜 Step 5 — Onboarding Wizard

```typescript
// features/onboarding/components/onboarding-stepper.tsx
'use client';

import { useState } from 'react';
import { ProfileSetupStep } from './profile-setup-step';
import { IdentityUploadStep } from './identity-upload-step';
import { CredentialUploadStep } from './credential-upload-step';
import { StudentInfoStep } from './student-info-step';
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'next/navigation';

const STEPS = ['profile', 'identity', 'role-specific'] as const;

export function OnboardingStepper() {
  const [stepIndex, setStepIndex] = useState(0);
  const isStudent = useAuthStore((s) => s.isStudent);
  const router = useRouter();

  const next = () => {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="mx-auto max-w-md p-6">
      <div className="mb-5 flex items-center gap-1">
        {STEPS.map((step, i) => (
          <div key={step} className={`h-1 flex-1 rounded-full ${i <= stepIndex ? 'bg-[--color-hw-600]' : 'bg-[--color-background-tertiary]'}`} />
        ))}
      </div>

      {stepIndex === 0 && <ProfileSetupStep onComplete={next} />}
      {stepIndex === 1 && <IdentityUploadStep onComplete={next} />}
      {stepIndex === 2 && (isStudent ? <StudentInfoStep onComplete={next} /> : <CredentialUploadStep onComplete={next} />)}
    </div>
  );
}
```

```typescript
// features/onboarding/components/identity-upload-step.tsx
'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export function IdentityUploadStep({ onComplete }: { onComplete: () => void }) {
  const [nin, setNin] = useState('');
  const [idFile, setIdFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const idDocUrl = await uploadViaPresignedUrl(idFile!, 'identity');
      const selfieUrl = await uploadViaPresignedUrl(selfieFile!, 'identity');
      return apiClient.post('/verification/identity', { nin, idDocUrl, selfieUrl });
    },
    onSuccess: onComplete,
  });

  async function uploadViaPresignedUrl(file: File, prefix: string): Promise<string> {
    const { data } = await apiClient.post('/users/me/avatar', { mimeType: file.type, fileSize: file.size });
    await fetch(data.data.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
    return data.data.fileUrl;
  }

  return (
    <div>
      <h2 className="mb-1 text-sm font-medium">Identity verification</h2>
      <p className="mb-4 text-xs text-[--color-text-secondary]">Upload a valid government-issued ID</p>

      <input value={nin} onChange={(e) => setNin(e.target.value)} placeholder="NIN (optional)"
             className="mb-3 w-full rounded-md border px-2.5 py-1.5 text-xs" />

      <input type="file" accept="image/*,application/pdf" onChange={(e) => setIdFile(e.target.files?.[0] ?? null)}
             className="mb-3 w-full text-xs" />
      <input type="file" accept="image/*" onChange={(e) => setSelfieFile(e.target.files?.[0] ?? null)}
             className="mb-4 w-full text-xs" />

      <button onClick={() => submitMutation.mutate()} disabled={!idFile || !selfieFile || submitMutation.isPending}
              className="w-full rounded-md bg-[--color-hw-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
        {submitMutation.isPending ? 'Submitting...' : 'Submit for verification'}
      </button>
    </div>
  );
}
```

> ⚠️ **File upload follows the exact presigned-URL pattern from backend Phase 3: get the URL, PUT directly to S3, then send only the returned `fileUrl` to the backend's business endpoint.** Never send the raw file bytes through `/verification/identity` itself — that endpoint expects a JSON body with string URLs, not multipart form data, matching the `SubmitIdentityDto` shape from backend Phase 4.

---

## 🛡️ Step 6 — Route Middleware

```typescript
// middleware.ts
import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isAuthPage = req.nextUrl.pathname.startsWith('/login') || req.nextUrl.pathname.startsWith('/register');

  if (!isLoggedIn && !isAuthPage) {
    return NextResponse.redirect(new URL('/login', req.url));
  }
  if (isLoggedIn && isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

---

## 📡 API Reference

This phase consumes endpoints from backend Phase 2 (auth) and backend Phase 4 (identity verification).

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register with role (hw or hs) |
| POST | `/auth/otp/verify` | Verify OTP |
| POST | `/auth/otp/resend` | Resend OTP |
| POST | `/auth/login` | Login (consumed via NextAuth Credentials provider) |
| GET | `/auth/google` | Google OAuth (consumed via NextAuth Google provider) |
| POST | `/verification/identity` | Submit identity documents |

---

## ✅ Verification Checklist

- [ ] Selecting "Healthcare Student" in the registration form reveals the institution/field/grad-year inputs; selecting "Healthcare Worker" hides them
- [ ] Submitting registration as a student without institution/gradYear shows the Zod validation error before any network call fires
- [ ] Successful registration redirects to the OTP verification page with the identifier in the URL
- [ ] Correct OTP redirects to `/onboarding`; incorrect OTP shows an inline error without navigating away
- [ ] After login, `useAuthSync` correctly populates `useAuthStore` — confirm via Zustand devtools or a console log that `role`, `isWorker`, `isStudent` are all correct
- [ ] The onboarding stepper shows `CredentialUploadStep` for HW users and `StudentInfoStep` for HS users at step 3
- [ ] Identity document upload completes the full presign → S3 PUT → backend confirm sequence and creates a `verifications` row in Neon with status `PENDING`
- [ ] Navigating to `/dashboard` while logged out redirects to `/login` via middleware
- [ ] Navigating to `/login` while already logged in redirects to `/dashboard`

---

## ⚠️ Common Pitfalls

> **Pitfall: NextAuth session and Zustand auth store falling out of sync.**
> If `useAuthSync` isn't called early enough in the component tree (e.g. only inside a deeply nested component that doesn't mount on first paint), components reading from `useAuthStore` before the sync effect runs will see stale `null` values even though the user is actually logged in via NextAuth. Keep the sync hook at the dashboard layout root, as shown in Step 2.

> **Pitfall: the middleware matcher accidentally blocking the NextAuth API routes.**
> The `matcher` config above explicitly excludes `/api`, which includes `/api/auth/*`. If this exclusion is removed or narrowed, NextAuth's own internal routes get redirected by the auth check meant for application pages, breaking login entirely in a way that's confusing to debug.

---

## ➡️ Next Phase

Move to **Worker Phase 3 — Profile & Credentials**, which builds the ongoing profile editing experience beyond the initial onboarding wizard, plus the full credential management screen for HW users.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md