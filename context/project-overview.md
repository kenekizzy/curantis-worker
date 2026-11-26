# CareGiverNG — Healthcare Worker & Student Application

> Next.js 16 · Tailwind CSS v4 · Zustand · TanStack Query · Socket.io

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [State Management](#-state-management-zustand--tanstack-query)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Role Differences](#-role-differences-hw-vs-hs)
- [Core Features](#-core-features)
- [In-App Chat Flow](#-in-app-chat-flow)
- [UI/UX Guidelines](#-uiux-guidelines)
- [Environment & Config](#-environment--config)
- [Development Notes](#-development-notes)

---

## 🎯 Overview

The Worker application serves two distinct but overlapping roles on a single codebase:

| Role                      | Code label | Key distinction                                              |
| ------------------------- | :--------: | ------------------------------------------------------------ |
| **Healthcare Worker**     | `hw`       | Licensed professional; can accept all service categories     |
| **Healthcare Student**    | `hs`       | Enrolled student; restricted to non-regulated categories only|

Both roles use the same Next.js application. Role-based rendering is handled by checking the `role` field in Zustand's auth store — restricted UI elements are hidden for HS users, and the backend independently enforces category restrictions.

**State management choice — Zustand + TanStack Query:**
The worker app has well-scoped, domain-specific state: job feed, availability calendar, earnings, and chat. Zustand's simplicity and minimal boilerplate suit this pattern perfectly — no reducers, no action types, just stores with direct setters. TanStack Query handles server state (job feed, booking history, earnings data) with efficient caching and background refetching.

---

## 🛠️ Tech Stack

| Category             | Technology                       | Notes                                                  |
| -------------------- | -------------------------------- | ------------------------------------------------------ |
| **Framework**        | Next.js 16 (App Router)          | SSR for public profile; CSR for dashboard              |
| **Language**         | TypeScript 5.5+                  | Strict mode throughout                                 |
| **Styling**          | Tailwind CSS v4                  | CSS-first config; `@theme` directive                   |
| **Components**       | shadcn/ui                        | Accessible primitives; dark mode default               |
| **State — Server**   | TanStack Query v5                | Job feed, bookings, earnings — caching + refetch       |
| **State — Client**   | Zustand v5                       | Auth, availability, UI state, chat, notifications      |
| **Real-time**        | Socket.io Client                 | Incoming booking requests, chat, live notifications    |
| **Forms**            | React Hook Form + Zod            | Profile edit, availability, credential upload          |
| **Calendar**         | react-big-calendar               | Weekly availability and booking schedule view          |
| **Auth**             | NextAuth v5 (JWT + Google OAuth) | Session management; role enforced at middleware        |
| **File Upload**      | react-dropzone + Cloudinary      | Credential and ID document upload                      |
| **Testing**          | Playwright                       | End-to-end tests                                       |

---

## 🗂️ State Management (Zustand + TanStack Query)

### Store design philosophy

Each Zustand store owns a single domain — no mega-store. TanStack Query owns all server-fetched data. Zustand owns ephemeral UI and real-time state that doesn't belong in a server cache.

```
Zustand Stores
├── useAuthStore          → user, role, accessToken, setCredentials, clearAuth
├── useAvailabilityStore  → weekly schedule draft, unsaved changes, edit mode
├── useJobFeedStore       → active filter, sort, selected job preview
├── useChatStore          → active conversation, messages, typing, presence
├── useNotificationStore  → unread count, notification list, markRead
└── useUIStore            → sidebar open, active tab, toast queue, drawer state

TanStack Query
├── useProfileQuery        GET /users/me/profile
├── useJobFeedQuery        GET /bookings (pending requests)
├── useBookingsQuery       GET /bookings (all — with status filter)
├── useBookingDetailQuery  GET /bookings/:id
├── useEarningsQuery       GET /workers/me/earnings
├── useTransactionsQuery   GET /workers/me/transactions
├── useCredentialsQuery    GET /verification/credentials
├── useConversationsQuery  GET /chat/conversations
├── useAcceptMutation      PATCH /bookings/:id/accept
├── useDeclineMutation     PATCH /bookings/:id/decline
├── useStartMutation       PATCH /bookings/:id/start
├── useCompleteMutation    PATCH /bookings/:id/complete
└── useUploadCredMutation  POST /verification/credentials
```

### Auth store

```typescript
// stores/auth.store.ts
interface AuthState {
  user:         WorkerUser | null;
  role:         'hw' | 'hs' | null;
  accessToken:  string | null;
  isWorker:     boolean;
  isStudent:    boolean;
  setCredentials: (user: WorkerUser, token: string) => void;
  clearAuth:      () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user:        null,
      role:        null,
      accessToken: null,
      isWorker:    false,
      isStudent:   false,
      setCredentials: (user, accessToken) =>
        set({
          user,
          accessToken,
          role:      user.role,
          isWorker:  user.role === 'hw',
          isStudent: user.role === 'hs',
        }),
      clearAuth: () =>
        set({ user: null, role: null, accessToken: null, isWorker: false, isStudent: false }),
    }),
    { name: 'cg-worker-auth', partialize: (s) => ({ user: s.user, role: s.role }) }
    // ⚠️ Never persist accessToken — re-fetched from NextAuth session
  )
);
```

### Availability store (draft management)

```typescript
// stores/availability.store.ts
interface AvailabilityState {
  slots:        AvailabilitySlot[];
  blocks:       AvailabilityBlock[];
  draftSlots:   AvailabilitySlot[];       // unsaved edits
  hasChanges:   boolean;
  editMode:     boolean;
  isPaused:     boolean;
  setSlots:     (slots: AvailabilitySlot[]) => void;
  updateDraft:  (slots: AvailabilitySlot[]) => void;
  discardDraft: () => void;
  setEditMode:  (v: boolean) => void;
  setPaused:    (v: boolean) => void;
}

export const useAvailabilityStore = create<AvailabilityState>()((set, get) => ({
  slots:        [],
  blocks:       [],
  draftSlots:   [],
  hasChanges:   false,
  editMode:     false,
  isPaused:     false,
  setSlots:     (slots)  => set({ slots, draftSlots: slots }),
  updateDraft:  (slots)  => set({ draftSlots: slots, hasChanges: true }),
  discardDraft: ()       => set({ draftSlots: get().slots, hasChanges: false }),
  setEditMode:  (v)      => set({ editMode: v }),
  setPaused:    (v)      => set({ isPaused: v }),
}));
```

### TanStack Query setup

```typescript
// lib/query-client.ts
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:        60_000,       // 1 minute
      gcTime:           300_000,      // 5 minutes
      retry:            2,
      refetchOnWindowFocus: true,
    },
    mutations: {
      onError: (error) => toast.error(getErrorMessage(error)),
    },
  },
});

// features/bookings/hooks/use-bookings.ts
export function useJobFeed() {
  const token = useAuthStore(s => s.accessToken);

  return useInfiniteQuery({
    queryKey: ['bookings', 'job-feed'],
    queryFn:  ({ pageParam }) =>
      apiClient.get('/bookings', { params: { status: 'PENDING', cursor: pageParam } }),
    getNextPageParam: (last) => last.meta?.next_cursor,
    enabled: !!token,
    refetchInterval: 30_000,   // Poll job feed every 30s as fallback
  });
}

export function useAcceptBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, message }: { id: string; message?: string }) =>
      apiClient.patch(`/bookings/${id}/accept`, { message }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Booking accepted');
    },
  });
}
```

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph NextJS["Next.js 16 Worker App"]
        subgraph Server["Server Components (SSR)"]
            PublicProfile["Public Profile Page (SEO)"]
        end
        subgraph Client["Client Components"]
            Dashboard["Worker Dashboard"]
            JobFeed["Job Feed (real-time)"]
            Availability["Availability Calendar"]
            Earnings["Earnings Dashboard"]
            Chat["Chat UI"]
            Profile["Profile Editor"]
            Verification["Verification Upload"]
        end
        Middleware["Auth Middleware (role: hw | hs)"]
    end

    subgraph Zustand["Zustand Stores"]
        AuthStore["useAuthStore"]
        AvailStore["useAvailabilityStore"]
        ChatStore["useChatStore"]
        UIStore["useUIStore"]
    end

    subgraph TanStack["TanStack Query"]
        ServerCache["Server State Cache"]
    end

    subgraph Socket["Real-time"]
        SocketClient["Socket.io Client"]
        SocketProvider["SocketProvider"]
    end

    Backend["NestJS Backend API"]
    WS["WebSocket Gateway"]

    Client --> Zustand
    Client --> TanStack
    TanStack --> Backend
    SocketProvider --> Zustand
    SocketClient --> WS
```

---

## 📁 Project Structure

```
caregiverng-worker/
├── app/
│   │
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx                     # Role selector: HW vs HS
│   │   ├── register/verify-otp/
│   │   │   └── page.tsx
│   │   ├── onboarding/
│   │   │   ├── page.tsx                     # Profile setup wizard
│   │   │   └── verification/
│   │   │       └── page.tsx                 # Identity doc upload
│   │   └── layout.tsx
│   │
│   ├── (dashboard)/                         # Auth + role protected
│   │   ├── layout.tsx                       # Sidebar + TanStack Provider + Zustand sync
│   │   │
│   │   ├── page.tsx                         # Dashboard home — today's jobs, earnings summary
│   │   │
│   │   ├── jobs/
│   │   │   ├── page.tsx                     # Pending job requests feed
│   │   │   └── [id]/
│   │   │       └── page.tsx                 # Job request detail — accept/decline
│   │   │
│   │   ├── bookings/
│   │   │   ├── page.tsx                     # All bookings (upcoming, active, completed)
│   │   │   └── [id]/
│   │   │       └── page.tsx                 # Booking detail — start/complete actions
│   │   │
│   │   ├── availability/
│   │   │   └── page.tsx                     # Weekly schedule + date blocks + pause toggle
│   │   │
│   │   ├── earnings/
│   │   │   └── page.tsx                     # Earnings dashboard + transaction history
│   │   │
│   │   ├── profile/
│   │   │   └── page.tsx                     # Edit profile — bio, skills, rate, photo
│   │   │
│   │   ├── verification/
│   │   │   ├── page.tsx                     # Verification status overview
│   │   │   ├── identity/
│   │   │   │   └── page.tsx                 # Identity doc re-upload
│   │   │   └── credentials/
│   │   │       └── page.tsx                 # Professional credentials (HW only)
│   │   │
│   │   ├── chat/
│   │   │   ├── page.tsx                     # Conversation list
│   │   │   └── [conversationId]/
│   │   │       └── page.tsx                 # Chat window
│   │   │
│   │   └── settings/
│   │       ├── page.tsx
│   │       └── bank-accounts/
│   │           └── page.tsx                 # Add/manage bank accounts for payouts
│   │
│   ├── profile/
│   │   └── [workerId]/
│   │       └── page.tsx                     # Public-facing SSR profile (SEO)
│   │
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts
│   │   └── chat/
│   │       └── upload/
│   │           └── route.ts                 # Proxy file upload to backend
│   │
│   ├── layout.tsx                           # Root layout — QueryClientProvider, Providers
│   ├── loading.tsx
│   ├── error.tsx
│   └── not-found.tsx
│
├── features/
│   │
│   ├── auth/
│   │   ├── components/
│   │   │   ├── login-form.tsx
│   │   │   ├── register-form.tsx            # Includes role selector (HW vs HS)
│   │   │   ├── otp-form.tsx
│   │   │   └── google-button.tsx
│   │   ├── hooks/
│   │   │   └── use-auth-sync.ts             # NextAuth session → Zustand sync
│   │   └── validators/
│   │       └── auth.schema.ts
│   │
│   ├── onboarding/
│   │   ├── components/
│   │   │   ├── onboarding-stepper.tsx
│   │   │   ├── profile-setup-step.tsx
│   │   │   ├── identity-upload-step.tsx
│   │   │   ├── credential-upload-step.tsx   # HW only
│   │   │   └── student-info-step.tsx        # HS only
│   │   └── hooks/
│   │       └── use-onboarding.ts
│   │
│   ├── profile/
│   │   ├── components/
│   │   │   ├── profile-form.tsx
│   │   │   ├── avatar-upload.tsx
│   │   │   ├── skills-editor.tsx
│   │   │   ├── rate-input.tsx               # Hourly rate — validated ≥ ₦500
│   │   │   └── profile-preview.tsx          # Preview as clients see it
│   │   └── hooks/
│   │       └── use-profile-form.ts
│   │
│   ├── verification/
│   │   ├── components/
│   │   │   ├── verification-status-card.tsx # Shows current status + progress
│   │   │   ├── identity-upload-form.tsx
│   │   │   ├── credential-card.tsx          # Individual credential with status
│   │   │   ├── credential-upload-form.tsx   # HW only
│   │   │   └── expiry-alert.tsx             # 60/30 day expiry warning
│   │   └── hooks/
│   │       └── use-verification-status.ts
│   │
│   ├── jobs/
│   │   ├── components/
│   │   │   ├── job-feed.tsx                 # List of incoming requests
│   │   │   ├── job-request-card.tsx         # Client first name, service, date, rate
│   │   │   ├── job-detail-drawer.tsx        # Full request detail + accept/decline
│   │   │   ├── accept-dialog.tsx            # Optional message to client
│   │   │   ├── decline-dialog.tsx           # Reason for declining
│   │   │   └── response-countdown.tsx       # 2-hour countdown timer
│   │   ├── hooks/
│   │   │   └── use-job-feed.ts              # TanStack Query + Socket.io new-request event
│   │   └── utils/
│   │       └── check-category-allowed.ts    # HS restriction enforcement (client-side guard)
│   │
│   ├── bookings/
│   │   ├── components/
│   │   │   ├── bookings-tabs.tsx            # Upcoming / Active / Completed / Cancelled
│   │   │   ├── booking-card.tsx
│   │   │   ├── booking-detail.tsx
│   │   │   ├── start-job-button.tsx         # Confirmation + early-start warning
│   │   │   └── complete-job-button.tsx      # Triggers escrow release countdown
│   │   └── hooks/
│   │       └── use-active-booking.ts        # Polls active booking status
│   │
│   ├── availability/
│   │   ├── components/
│   │   │   ├── weekly-schedule-editor.tsx   # react-big-calendar weekly view
│   │   │   ├── date-block-picker.tsx        # Block specific dates (holidays/exams)
│   │   │   ├── exam-period-block.tsx        # HS only — exam period with date range
│   │   │   ├── availability-toggle.tsx      # Full pause toggle
│   │   │   └── unsaved-changes-bar.tsx      # Discard / Save draft changes
│   │   └── hooks/
│   │       └── use-availability.ts          # Zustand draft + TanStack save mutation
│   │
│   ├── earnings/
│   │   ├── components/
│   │   │   ├── earnings-summary.tsx         # Total, pending, available
│   │   │   ├── earnings-chart.tsx           # Monthly bar chart
│   │   │   ├── transaction-list.tsx         # Per-booking with commission breakdown
│   │   │   ├── bank-account-form.tsx        # Add bank + API name resolve
│   │   │   └── payout-status-badge.tsx
│   │   └── hooks/
│   │       └── use-earnings.ts
│   │
│   ├── experience-log/                      # HS only
│   │   ├── components/
│   │   │   └── experience-log-list.tsx      # Completed bookings as experience entries
│   │   └── hooks/
│   │       └── use-experience-log.ts
│   │
│   └── chat/
│       ├── components/
│       │   ├── chat-list.tsx
│       │   ├── chat-window.tsx
│       │   ├── message-bubble.tsx
│       │   ├── typing-indicator.tsx
│       │   ├── presence-dot.tsx
│       │   ├── chat-input.tsx
│       │   └── file-attachment-preview.tsx
│       ├── hooks/
│       │   └── use-chat.ts                  # Socket.io + Zustand chatStore
│       └── utils/
│           └── format-message.ts
│
├── stores/
│   ├── auth.store.ts
│   ├── availability.store.ts
│   ├── job-feed.store.ts
│   ├── chat.store.ts
│   ├── notification.store.ts
│   └── ui.store.ts
│
├── components/
│   ├── ui/                                  # shadcn/ui components
│   ├── layout/
│   │   ├── sidebar.tsx
│   │   ├── navbar.tsx
│   │   ├── mobile-nav.tsx
│   │   └── dashboard-shell.tsx
│   └── shared/
│       ├── verified-badge.tsx
│       ├── student-badge.tsx                # HS-specific badge
│       ├── restricted-category-notice.tsx   # Shown when HS tries restricted cat
│       ├── naira-amount.tsx
│       ├── star-rating.tsx
│       ├── page-header.tsx
│       ├── empty-state.tsx
│       ├── loading-skeleton.tsx
│       └── confirm-dialog.tsx
│
├── lib/
│   ├── auth.ts                              # NextAuth config
│   ├── api-client.ts                        # Axios instance with token interceptor
│   ├── socket.ts                            # Socket.io singleton
│   ├── query-client.ts                      # TanStack QueryClient config
│   ├── constants.ts
│   └── utils.ts
│
├── providers/
│   ├── query-provider.tsx                   # TanStack QueryClientProvider
│   ├── socket-provider.tsx                  # Socket.io + Zustand bridge
│   └── theme-provider.tsx
│
├── types/
│   ├── api.ts
│   ├── worker.ts
│   └── chat.ts
│
├── middleware.ts                            # NextAuth; block HS from HW-only routes
├── next.config.ts
├── tsconfig.json
├── package.json
└── .env.local
```

---

## 🔀 Role Differences (HW vs HS)

| Feature                      | Healthcare Worker (HW)             | Healthcare Student (HS)                    |
| ---------------------------- | ---------------------------------- | ------------------------------------------ |
| Service categories           | All 8 categories                   | Non-regulated only (no wound care, nursing, live-in) |
| Credentials tab              | Visible — upload professional certs| Hidden                                     |
| Student info tab             | Hidden                             | Visible — institution, grad year, field    |
| Experience log               | Hidden                             | Visible — builds from completed bookings   |
| Exam period block            | Not available                      | Available in availability calendar         |
| Verification badge           | `Verified` (green)                 | `Verified Student` (purple)                |
| Graduation upgrade prompt    | N/A                                | Shown when grad year is current year       |

### Role-based rendering pattern

```typescript
// Using Zustand auth store — no prop drilling
function CredentialsTab() {
  const isWorker = useAuthStore(s => s.isWorker);
  if (!isWorker) return null;
  return <CredentialUploadForm />;
}

function ExamPeriodBlock() {
  const isStudent = useAuthStore(s => s.isStudent);
  if (!isStudent) return null;
  return <ExamPeriodPicker />;
}

// Category restriction guard
function JobRequestCard({ job }: { job: JobRequest }) {
  const isStudent = useAuthStore(s => s.isStudent);
  const isRestricted = job.category.isRestricted && isStudent;

  return (
    <div className={isRestricted ? 'opacity-50 pointer-events-none' : ''}>
      {isRestricted && <RestrictedCategoryNotice />}
      {/* job card content */}
    </div>
  );
}
```

---

## 🧩 Core Features

### Job request response (2-hour countdown)

```typescript
// features/jobs/hooks/use-job-feed.ts
export function useJobFeed() {
  const socket = useSocket();
  const queryClient = useQueryClient();

  // TanStack Query — initial load + 30s background poll
  const query = useInfiniteQuery({
    queryKey: ['jobs', 'pending'],
    queryFn: ({ pageParam }) =>
      apiClient.get('/bookings', { params: { status: 'PENDING', cursor: pageParam } }),
    getNextPageParam: (last) => last.meta?.next_cursor,
    refetchInterval: 30_000,
  });

  // Socket.io — push new request instantly (no wait for poll)
  useEffect(() => {
    if (!socket) return;
    socket.on('booking:request', (booking: Booking) => {
      queryClient.setQueryData(['jobs', 'pending'], (old: any) => ({
        ...old,
        pages: [{ data: [booking, ...(old?.pages?.[0]?.data ?? [])], meta: old?.pages?.[0]?.meta }],
      }));
      useNotificationStore.getState().increment();
    });
    return () => { socket.off('booking:request'); };
  }, [socket, queryClient]);

  return query;
}
```

### Start / complete job with validation

```typescript
// features/bookings/components/start-job-button.tsx
export function StartJobButton({ booking }: { booking: Booking }) {
  const { mutate: startJob, isPending } = useStartBooking();
  const minutesUntilStart = differenceInMinutes(new Date(booking.scheduledStart), new Date());
  const isTooEarly = minutesUntilStart > 30;

  const handleStart = () => {
    if (isTooEarly) {
      if (!confirm(`This booking starts in ${minutesUntilStart} minutes. Start early?`)) return;
    }
    startJob(booking.id);
  };

  return (
    <Button onClick={handleStart} disabled={isPending} variant="default">
      {isPending ? 'Starting...' : 'Start Job'}
    </Button>
  );
}
```

### Bank account with API name resolve

```typescript
// features/earnings/components/bank-account-form.tsx
export function BankAccountForm() {
  const { register, watch, setValue } = useForm<BankAccountDto>();
  const accountNumber = watch('accountNumber');
  const bankCode      = watch('bankCode');

  // Resolve account name when 10-digit number + bank code entered
  const { data: resolvedName, isLoading: resolving } = useQuery({
    queryKey: ['resolve-account', accountNumber, bankCode],
    queryFn:  () => apiClient.get('/workers/me/bank-accounts/resolve', {
      params: { accountNumber, bankCode }
    }),
    enabled: accountNumber?.length === 10 && !!bankCode,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (resolvedName) setValue('accountName', resolvedName.data.account_name);
  }, [resolvedName, setValue]);

  return (
    <form>
      {/* bank selector, account number, auto-filled account name */}
      {resolving && <p className="text-muted-foreground text-sm">Verifying account...</p>}
      {resolvedName && <p className="text-verified font-medium">{resolvedName.data.account_name}</p>}
    </form>
  );
}
```

---

## 💬 In-App Chat Flow

Workers and students communicate with their booked clients via in-app chat. Chat is unlocked once a booking is **confirmed** (client payment complete).

### Socket provider (Zustand-bridged)

```typescript
// providers/socket-provider.tsx
'use client';

export function SocketProvider({ children }: { children: ReactNode }) {
  const socketRef  = useRef<Socket | null>(null);
  const accessToken = useAuthStore(s => s.accessToken);

  useEffect(() => {
    if (!accessToken) return;

    const socket = io(`${process.env.NEXT_PUBLIC_WS_URL}/chat`, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });

    socketRef.current = socket;
    const chatStore = useChatStore.getState();
    const notifStore = useNotificationStore.getState();

    // ── Incoming message ─────────────────────────────────────
    socket.on('chat:message', (message: Message) => {
      chatStore.addMessage(message);
      if (message.conversationId !== chatStore.activeConversationId) {
        notifStore.increment();
      }
    });

    // ── Typing indicator ─────────────────────────────────────
    socket.on('chat:typing', ({ userId, conversationId }) => {
      chatStore.setTyping(conversationId, userId, true);
      setTimeout(() => chatStore.setTyping(conversationId, userId, false), 3000);
    });

    // ── Presence ─────────────────────────────────────────────
    socket.on('chat:presence', ({ userId, status }) => {
      chatStore.setPresence(userId, status);
    });

    // ── Read receipts ─────────────────────────────────────────
    socket.on('chat:read', ({ userId, conversationId, lastReadAt }) => {
      chatStore.setReadReceipt(conversationId, userId, lastReadAt);
    });

    // ── New booking request (live notification) ───────────────
    socket.on('booking:request', (booking: Booking) => {
      notifStore.addNotification({
        id:    booking.id,
        type:  'BOOKING_REQUEST',
        title: 'New booking request',
        body:  `New ${booking.category.name} request from a client`,
      });
      notifStore.increment();
    });

    // ── Heartbeat ─────────────────────────────────────────────
    const heartbeat = setInterval(() => socket.emit('chat:heartbeat'), 60_000);

    return () => {
      clearInterval(heartbeat);
      socket.disconnect();
    };
  }, [accessToken]);

  return (
    <SocketContext.Provider value={socketRef}>
      {children}
    </SocketContext.Provider>
  );
}
```

### Zustand chat store

```typescript
// stores/chat.store.ts
interface ChatState {
  conversations:        Conversation[];
  activeConversationId: string | null;
  messages:             Record<string, Message[]>;
  typing:               Record<string, Record<string, boolean>>;  // convId → userId → bool
  presence:             Record<string, 'online' | 'offline' | 'away'>;
  readReceipts:         Record<string, Record<string, string>>;   // convId → userId → ISO

  setActiveConversation: (id: string) => void;
  setConversations:      (c: Conversation[]) => void;
  setMessages:           (conversationId: string, msgs: Message[]) => void;
  addMessage:            (msg: Message) => void;
  addOptimisticMessage:  (msg: Message) => void;
  ackMessage:            (tempId: string, confirmedMsg: Message) => void;
  setTyping:             (conversationId: string, userId: string, isTyping: boolean) => void;
  setPresence:           (userId: string, status: 'online' | 'offline' | 'away') => void;
  setReadReceipt:        (conversationId: string, userId: string, lastReadAt: string) => void;
}

export const useChatStore = create<ChatState>()((set, get) => ({
  conversations:        [],
  activeConversationId: null,
  messages:             {},
  typing:               {},
  presence:             {},
  readReceipts:         {},

  setActiveConversation: (id) => set({ activeConversationId: id }),
  setConversations:      (conversations) => set({ conversations }),

  setMessages: (conversationId, msgs) =>
    set(s => ({ messages: { ...s.messages, [conversationId]: msgs } })),

  addMessage: (msg) =>
    set(s => ({
      messages: {
        ...s.messages,
        [msg.conversationId]: [...(s.messages[msg.conversationId] ?? []), msg],
      },
    })),

  addOptimisticMessage: (msg) =>
    set(s => ({
      messages: {
        ...s.messages,
        [msg.conversationId]: [
          ...(s.messages[msg.conversationId] ?? []),
          { ...msg, status: 'sending' },
        ],
      },
    })),

  ackMessage: (tempId, confirmed) =>
    set(s => {
      const updated = { ...s.messages };
      for (const [convId, msgs] of Object.entries(updated)) {
        const idx = msgs.findIndex(m => m.id === tempId);
        if (idx !== -1) {
          updated[convId] = [
            ...msgs.slice(0, idx),
            { ...confirmed, status: 'sent' },
            ...msgs.slice(idx + 1),
          ];
          break;
        }
      }
      return { messages: updated };
    }),

  setTyping: (conversationId, userId, isTyping) =>
    set(s => ({
      typing: {
        ...s.typing,
        [conversationId]: { ...(s.typing[conversationId] ?? {}), [userId]: isTyping },
      },
    })),

  setPresence: (userId, status) =>
    set(s => ({ presence: { ...s.presence, [userId]: status } })),

  setReadReceipt: (conversationId, userId, lastReadAt) =>
    set(s => ({
      readReceipts: {
        ...s.readReceipts,
        [conversationId]: { ...(s.readReceipts[conversationId] ?? {}), [userId]: lastReadAt },
      },
    })),
}));
```

### use-chat hook (worker side)

```typescript
// features/chat/hooks/use-chat.ts
export function useChat(conversationId: string) {
  const socket   = useSocket();
  const messages = useChatStore(s => s.messages[conversationId] ?? []);
  const typing   = useChatStore(s => s.typing[conversationId] ?? {});
  const addOptimisticMessage = useChatStore(s => s.addOptimisticMessage);
  const ackMessage           = useChatStore(s => s.ackMessage);

  // Load history via TanStack Query (cached + refetch on mount)
  const { data: history } = useQuery({
    queryKey: ['chat', 'history', conversationId],
    queryFn:  () => apiClient.get(`/chat/${conversationId}/messages`),
    onSuccess: (data) => useChatStore.getState().setMessages(conversationId, data.data),
  });

  // Join room on mount
  useEffect(() => {
    socket?.emit('chat:join', { conversationId });
    return () => { socket?.emit('chat:leave', { conversationId }); };
  }, [conversationId, socket]);

  const sendMessage = useCallback((text: string) => {
    const tempId = `temp-${crypto.randomUUID()}`;
    addOptimisticMessage({ id: tempId, conversationId, text, createdAt: new Date().toISOString() });

    socket?.emit('chat:send', { conversationId, text });
    socket?.once('chat:message:ack', ({ messageId, sentAt }: { messageId: string; sentAt: string }) => {
      ackMessage(tempId, { id: messageId, conversationId, text, createdAt: sentAt, status: 'sent' });
    });
  }, [socket, conversationId, addOptimisticMessage, ackMessage]);

  const sendFile = useCallback(async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('conversationId', conversationId);

    const res  = await fetch('/api/chat/upload', { method: 'POST', body: formData });
    const data = await res.json();

    socket?.emit('chat:send', {
      conversationId,
      fileUrl:  data.fileUrl,
      fileName: data.fileName,
      fileSize: data.fileSize,
      fileType: data.fileType,
    });
  }, [socket, conversationId]);

  const emitTyping = useDebouncedCallback(
    () => socket?.emit('chat:typing', { conversationId }),
    500
  );

  const markRead = useCallback(() => {
    socket?.emit('chat:read', { conversationId, lastReadAt: new Date().toISOString() });
  }, [socket, conversationId]);

  const typingUsers = Object.entries(typing)
    .filter(([, isTyping]) => isTyping)
    .map(([userId]) => userId);

  return { messages, typingUsers, sendMessage, sendFile, emitTyping, markRead };
}
```

### Chat socket events reference

| Direction        | Event                 | Payload                                                    |
| ---------------- | --------------------- | ---------------------------------------------------------- |
| Client → Server  | `chat:join`           | `{ conversationId }`                                       |
| Client → Server  | `chat:send`           | `{ conversationId, text?, fileUrl?, fileType?, fileName? }`|
| Client → Server  | `chat:typing`         | `{ conversationId }`                                       |
| Client → Server  | `chat:read`           | `{ conversationId, lastReadAt }`                           |
| Client → Server  | `chat:leave`          | `{ conversationId }`                                       |
| Client → Server  | `chat:heartbeat`      | (empty)                                                    |
| Server → Client  | `chat:message`        | `{ message: Message }`                                     |
| Server → Client  | `chat:message:ack`    | `{ messageId, sentAt }`                                    |
| Server → Client  | `chat:history`        | `{ messages: Message[] }`                                  |
| Server → Client  | `chat:typing`         | `{ userId, conversationId }`                               |
| Server → Client  | `chat:read`           | `{ userId, conversationId, lastReadAt }`                   |
| Server → Client  | `chat:presence`       | `{ userId, status: 'online' \| 'offline' \| 'away' }`      |
| Server → Client  | `booking:request`     | `{ booking: Booking }` — new incoming job request          |

---

## 🎨 UI/UX Guidelines

### Design principles

- **Income-focused** — Earnings and pending jobs always visible above the fold
- **Action-first** — Accept/decline and start/complete are primary actions; never buried
- **Role-clear** — Student badge and restricted notices are prominent but not stigmatising
- **Mobile-first** — Workers are frequently on mobile during shifts

### Tailwind CSS v4 setup

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  /* Worker role — green */
  --color-hw-900: #1A7A4A;
  --color-hw-600: #22A05E;
  --color-hw-100: #D5F0E0;

  /* Student role — purple */
  --color-hs-900: #7D3C98;
  --color-hs-600: #9B59B6;
  --color-hs-100: #EDE0F7;

  /* Status */
  --color-verified:  #10b981;
  --color-pending:   #f59e0b;
  --color-active:    #3b82f6;
  --color-completed: #6b7280;

  /* Earnings */
  --color-earning:   #059669;
  --color-pending-pay: #d97706;

  --font-sans: 'Inter Variable', ui-sans-serif, system-ui;
  --radius-card: 0.75rem;
}
```

### Layout structure

```
┌──────────────────────────────────────────────────────────────────┐
│  CareGiverNG Worker        🔔 2 new jobs              👤 Amaka   │
├──────────────────┬───────────────────────────────────────────────┤
│                  │                                               │
│  🏠 Dashboard    │  Today's Summary                              │
│  📋 Job Requests │  ┌───────────┐ ┌───────────┐ ┌───────────┐  │
│     (2 new)      │  │ ₦45,000   │ │ ₦12,500   │ │    3      │  │
│  📅 Bookings     │  │ This month│ │ Pending   │ │ Completed │  │
│  📆 Availability │  └───────────┘ └───────────┘ └───────────┘  │
│  💰 Earnings     │                                               │
│  ✅ Verification │  New Job Requests                             │
│  💬 Chat         │  ┌────────────────────────────────────────┐  │
│  👤 Profile      │  │ Elderly Care · Lagos, VI               │  │
│  ⚙️  Settings    │  │ Tomorrow 9am · 4hrs · ₦18,000          │  │
│                  │  │ ⏱️ 1hr 43min to respond   Accept Decline│  │
│                  │  └────────────────────────────────────────┘  │
└──────────────────┴───────────────────────────────────────────────┘
```

### Responsive behaviour

| Viewport            | Sidebar                     | Layout                          |
| ------------------- | --------------------------- | ------------------------------- |
| Desktop (≥1024px)   | Visible, collapsible        | Full sidebar + main content     |
| Tablet (768–1023px) | Drawer (hidden by default)  | Full-width content              |
| Mobile (<768px)     | Bottom navigation bar       | Stacked cards, full-width       |

---

## ⚙️ Environment & Config

```env
# .env.local

NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_WS_URL=http://localhost:3000

# NextAuth
NEXTAUTH_URL=http://localhost:3002
NEXTAUTH_SECRET=

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

---

## 🔧 Development Notes

> ⚠️ **Zustand persistence**
> Only persist non-sensitive user/role data with `persist` middleware.
> Never persist `accessToken` to localStorage — always re-derive from NextAuth session.

> ⚠️ **HS category restriction**
> The `check-category-allowed.ts` utility and restricted UI are client-side UX guards only.
> The backend independently rejects restricted category bookings at the API level regardless
> of what the frontend sends.

> ⚠️ **Availability draft state**
> Availability edits are held in Zustand's draft state until the user explicitly saves.
> Always show an `UnsavedChangesBar` when `hasChanges === true` to prevent accidental navigation loss.

> ⚠️ **TanStack Query + Zustand bridge**
> Zustand stores should never call TanStack Query directly. Instead, use `onSuccess` callbacks
> in `useQuery`/`useMutation` to push data into Zustand stores where real-time augmentation
> is needed (e.g. initialising `messages` for a conversation from a REST fetch).

---

## 🚀 Next Steps

1. [ ] Scaffold Next.js 16 project (`npx create-next-app@latest caregiverng-worker --typescript --app --tailwind`)
2. [ ] Install Zustand v5 and TanStack Query v5
3. [ ] Set up Tailwind CSS v4 with role-themed `@theme` config
4. [ ] Configure NextAuth v5 (email + Google OAuth); enforce `hw | hs` role at middleware
5. [ ] Build all Zustand stores (auth, availability, chat, ui, notifications)
6. [ ] Configure TanStack `QueryClientProvider` and `queryClient`
7. [ ] Build `SocketProvider` (Zustand-bridged)
8. [ ] Build auth pages (register with role selector, OTP, login)
9. [ ] Build onboarding wizard (profile → identity → credentials/student-info)
10. [ ] Build job feed with Socket.io push + TanStack background poll
11. [ ] Build bookings dashboard (start/complete lifecycle)
12. [ ] Build availability calendar (react-big-calendar + Zustand draft)
13. [ ] Build earnings dashboard + bank account management
14. [ ] Build in-app chat (Socket.io + Zustand chatStore)
15. [ ] Build credential/verification management (HW) and experience log (HS)
16. [ ] Role-based UI: HS restrictions, student badge, exam period block
17. [ ] Mobile responsive polish (bottom navigation)
18. [ ] Deploy to Vercel (separate domain: `workers.caregiverng.com`)

---

*Last updated: June 2026*