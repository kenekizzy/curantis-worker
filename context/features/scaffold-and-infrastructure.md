# Worker Phase 1 — Scaffold & Infrastructure

> Next.js 16 project setup · Zustand · TanStack Query · Tailwind CSS v4
> **Estimated time:** ~2 days · No features yet — this phase only produces infrastructure

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Create Next.js Project](#-step-1--create-nextjs-project)
- [Step 2 — Install & Configure Zustand](#-step-2--install--configure-zustand)
- [Step 3 — Install & Configure TanStack Query](#-step-3--install--configure-tanstack-query)
- [Step 4 — Tailwind CSS v4 Setup](#-step-4--tailwind-css-v4-setup)
- [Step 5 — API Client & App Shell](#-step-5--api-client--app-shell)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

By the end of this phase, you have a Next.js 16 App Router project with Zustand stores ready for auth/availability/chat/UI state, TanStack Query configured for all server-fetched data, Tailwind v4 styling with role-themed colours (green for HW, purple for HS), and an Axios client wired to the NestJS backend with a token-attachment interceptor skeleton. No booking logic yet — purely the scaffolding every later phase builds on.

---

## 🚀 Step 1 — Create Next.js Project

```bash
npx create-next-app@latest caregiverng-worker --typescript --app --tailwind --eslint --src-dir=false --import-alias "@/*"
cd caregiverng-worker
```

Choose **App Router** when prompted (default in Next.js 16). Decline Turbopack prompts if asked, unless your team has validated it for this project size.

### Enable strict TypeScript

```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

---

## 🗂️ Step 2 — Install & Configure Zustand

```bash
npm install zustand
```

### Store directory convention

Each Zustand store owns exactly one domain. No mega-store. This is established now so every later phase has an obvious place to put its state.

```typescript
// stores/auth.store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WorkerUser {
  id: string;
  email: string | null;
  phone: string | null;
  role: 'hw' | 'hs';
}

interface AuthState {
  user: WorkerUser | null;
  role: 'hw' | 'hs' | null;
  accessToken: string | null;
  isWorker: boolean;
  isStudent: boolean;
  setCredentials: (user: WorkerUser, accessToken: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      role: null,
      accessToken: null,
      isWorker: false,
      isStudent: false,
      setCredentials: (user, accessToken) =>
        set({
          user,
          accessToken,
          role: user.role,
          isWorker: user.role === 'hw',
          isStudent: user.role === 'hs',
        }),
      clearAuth: () => set({ user: null, role: null, accessToken: null, isWorker: false, isStudent: false }),
    }),
    {
      name: 'cg-worker-auth',
      partialize: (s) => ({ user: s.user, role: s.role }), // never persist accessToken
    },
  ),
);
```

```typescript
// stores/ui.store.ts
import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  activeDrawer: string | null;
  toggleSidebar: () => void;
  openDrawer: (id: string) => void;
  closeDrawer: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarOpen: true,
  activeDrawer: null,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  openDrawer: (id) => set({ activeDrawer: id }),
  closeDrawer: () => set({ activeDrawer: null }),
}));
```

> ⚠️ **`partialize` excludes `accessToken` from the persisted snapshot, deliberately.** Zustand's `persist` middleware writes to `localStorage` by default — persisting the access token there reopens the exact XSS vulnerability the short-lived-token pattern from backend Phase 2 was designed to avoid. The access token is re-derived from the NextAuth session on each load instead (wired in Worker Phase 2).

---

## 🔄 Step 3 — Install & Configure TanStack Query

```bash
npm install @tanstack/react-query @tanstack/react-query-devtools
```

```typescript
// lib/query-client.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 300_000,
      retry: 2,
      refetchOnWindowFocus: true,
    },
    mutations: {
      onError: (error: any) => {
        console.error('Mutation error:', error);
      },
    },
  },
});
```

```typescript
// providers/query-provider.tsx
'use client';

import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from '@/lib/query-client';
import { ReactNode } from 'react';

export function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
```

> ⚠️ **`QueryClient` must be instantiated once at module scope, not inside the provider component body on every render.** Creating a new `QueryClient` per render would wipe the entire cache constantly — this is a common Next.js App Router mistake when developers reflexively move things into `useState` without realizing a module-level singleton is correct here for a client-only app like this one.

---

## 🎨 Step 4 — Tailwind CSS v4 Setup

```bash
npm install tailwindcss@latest @tailwindcss/postcss@latest --force
```

```javascript
// postcss.config.mjs
const config = {
  plugins: { '@tailwindcss/postcss': {} },
};
export default config;
```

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  --color-hw-900: #1A7A4A;
  --color-hw-600: #22A05E;
  --color-hw-100: #D5F0E0;

  --color-hs-900: #7D3C98;
  --color-hs-600: #9B59B6;
  --color-hs-100: #EDE0F7;

  --color-verified: #10b981;
  --color-pending: #f59e0b;
  --color-active: #3b82f6;
  --color-completed: #6b7280;

  --color-earning: #059669;
  --color-pending-pay: #d97706;

  --font-sans: 'Inter Variable', ui-sans-serif, system-ui;
  --radius-card: 0.75rem;
}

:root {
  color-scheme: dark;
}
```

---

## 🔌 Step 5 — API Client & App Shell

```bash
npm install axios
```

```typescript
// lib/api-client.ts
import axios from 'axios';
import { useAuthStore } from '@/stores/auth.store';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 401 retry-with-refresh logic added in Worker Phase 2 alongside NextAuth setup
```

```typescript
// .env.local
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_WS_URL=http://localhost:3000
```

### Root layout wiring

```typescript
// app/layout.tsx
import { QueryProvider } from '@/providers/query-provider';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
```

> ⚠️ **`useAuthStore.getState()`, not the `useAuthStore()` hook, inside the Axios interceptor.** The interceptor function runs outside React's render cycle, so it cannot call a hook. Zustand stores expose `.getState()` specifically for reading current state from non-component code like this — this distinction trips up developers new to Zustand who reflexively reach for the hook everywhere.

---

## ✅ Verification Checklist

- [ ] `npm run dev` boots without errors and renders the default Next.js page
- [ ] React Query Devtools panel appears in development mode (bottom of screen)
- [ ] A test Zustand store value persists across a page refresh (confirm in `localStorage` under the `cg-worker-auth` key — only `user` and `role`, never `accessToken`)
- [ ] Tailwind utility classes using the custom `@theme` colours (e.g. `bg-[--color-hw-600]`) render correctly
- [ ] `apiClient` correctly attaches an `Authorization` header when a token exists in the auth store, and omits it when the store is empty

---

## ⚠️ Common Pitfalls

> **Pitfall: building one giant Zustand store instead of domain-scoped stores.**
> It's tempting to put `user`, `availability`, `chat`, and `ui` all in a single store for simplicity. Resist this — Worker Phase 4 (availability) and Worker Phase 7 (chat) both need their own focused stores with distinct update patterns, and a single mega-store makes selective re-renders harder to reason about as the app grows.

> **Pitfall: forgetting `'use client'` on the QueryProvider.**
> `QueryClientProvider` relies on React context, which requires a Client Component boundary in the App Router. Omitting `'use client'` produces a confusing build-time or runtime error about Server Components and context that doesn't obviously point back to this file.

---

## ➡️ Next Phase

Move to **Worker Phase 2 — Authentication & Onboarding**, which fills in the NextAuth configuration, the role-selector registration flow, and the multi-step onboarding wizard (profile → identity → credentials/student-info).

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md