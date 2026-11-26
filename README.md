# Curantis — Healthcare Worker & Student Portal

> Next.js 16 web application empowering Nigerian healthcare professionals (`HW`) and healthcare students (`HS`) to discover care jobs, set schedules, communicate with patients, and manage earnings.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Target User Roles (HW vs HS)](#-target-user-roles-hw-vs-hs)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Environment Configuration](#-environment-configuration)
- [Getting Started & Port Configuration](#-getting-started--port-configuration)
- [Available Scripts](#-available-scripts)
- [State Management Architecture](#-state-management-architecture)
- [Project Structure](#-project-structure)

---

## 🎯 Overview

The **Curantis Health Worker Portal** provides a dedicated workspace for vetted healthcare personnel across Nigeria. Workers manage their availability, review incoming booking requests, navigate to care locations, track earnings in Kobo, and initiate bank transfers directly to their registered Nigerian accounts.

---

## 👥 Target User Roles (HW vs HS)

The application supports two distinct roles on a single unified codebase:

| Role | Code Label | Key Distinction |
|---|:---:|---|
| **Healthcare Worker** | `HW` | Fully licensed doctors, nurses, and physiotherapists authorized to perform regulated medical and clinical procedures |
| **Healthcare Student** | `HS` | Enrolled medical/nursing students restricted to non-regulated personal care, companionship, and elder assistance |

Role-based rendering is automatically determined by the `role` property in `useAuthStore`. Restricted clinical categories are automatically filtered out for `HS` users both on the client and enforced strictly on the NestJS backend.

---

## 🚀 Key Features

- **Job Feed & Requests**: Real-time push notifications of incoming patient booking requests with details on care address, required duration, and fee.
- **Availability Management**:
  - Weekly recurring time slots (e.g. Monday–Friday 08:00–18:00)
  - Custom blackout dates and time-off blocks
- **Earnings & Financial Overview**:
  - Live balance breakdown: Total Earned, Escrow In-Review, and Available for Withdrawal
  - Seamless payout requests to verified Nigerian commercial bank accounts
- **Direct Messaging & Chat**: Real-time in-app chat with clients on namespace `/chat` with media attachment support.
- **Identity & Credential Onboarding**: Digital NIN verification, hospital badge uploads, and selfie matching for administrative review.
- **Experience Logbook**: Digital record of completed care hours and verified patient ratings.

---

## 🛠️ Tech Stack

| Category | Technology | Notes |
|---|---|---|
| **Framework** | Next.js 16 (App Router) | React 19, Server & Client components |
| **Language** | TypeScript 5+ | Strict mode enabled |
| **Styling** | Tailwind CSS v4 | CSS-first configuration via `@theme` in `app/globals.css` |
| **Components** | shadcn/ui primitives | Clean, modern medical dark/light interface |
| **Server State** | TanStack Query v5 (`@tanstack/react-query`) | Background fetching, caching, and optimistic updates |
| **Client State** | Zustand v5 (`zustand/middleware`) | Light, performant stores for auth, chat, notifications, and UI |
| **Networking** | Axios (`lib/api-client.ts`) | Auto-retries, refresh-token interception on 401 |
| **Real-time** | Socket.io Client | Mounted to backend `/chat` namespace |

---

## ⚙️ Environment Configuration

Create a `.env.local` file in the `health-worker/` directory:

```env
# Backend API (NestJS)
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_WS_URL=http://localhost:5000

# Auth Configuration
AUTH_URL=http://localhost:3001
NEXTAUTH_URL=http://localhost:3001
```

---

## 🏁 Getting Started & Port Configuration

> ⚠️ **Important Port Consideration**: By default, Next.js runs on port `3000`. Because the Curantis Client Portal also runs on `3000`, the Health Worker portal must be assigned **port 3001** to avoid port collisions and match the backend's `WORKER_URL=http://localhost:3001` CORS whitelist.

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Development Server on Port 3001**:
   ```bash
   # Specify port 3001 explicitly:
   npm run dev -- -p 3001
   # Or using npx:
   npx next dev -p 3001
   ```
   Navigate to **`http://localhost:3001`** in your browser.

---

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts Next.js development server (default port 3000; use `-p 3001` for Curantis stack) |
| `npm run build` | Compiles optimized production bundle |
| `npm run start` | Runs production server |
| `npm run lint` | Runs ESLint checks |

---

## 🧠 State Management Architecture

- **`useAuthStore` (`stores/auth.store.ts`)**:
  - Persists `user` and `role` to `localStorage` under `cg-worker-auth`.
  - Keeps sensitive `accessToken` in memory only.
  - Automatically updates session cookie `cg-session` checked by `middleware.ts`.
- **`apiClient` (`lib/api-client.ts`)**:
  - Automatically attaches `Authorization: Bearer <accessToken>`.
  - Listens for `401 Unauthorized` responses and transparently calls `/auth/refresh` with cookies enabled to renew access tokens without interrupting the user.
- **TanStack Query (`providers/query-provider.tsx`)**:
  - Caches queries for active bookings, job offers, and earnings balance.

---

## 📂 Project Structure

```
health-worker/
├── app/
│   ├── (auth)/                    # Sign in, registration, forgot-password, google-callback
│   ├── (dashboard)/               # Worker dashboard (jobs, bookings, calendar, earnings)
│   ├── api/                       # Next.js API route handlers
│   ├── globals.css                # Tailwind CSS v4 styling rules
│   ├── layout.tsx                 # Root application shell & QueryClient provider
│   ├── middleware.ts              # Route protection middleware
│   └── onboarding/                # Worker credential upload and NIN submission
├── components/                    # Shared reusable primitives and icons
├── features/                      # Domain feature modules
│   ├── auth/                      # Login, registration, OTP validation
│   ├── availability/              # Weekly recurring slots & blackout date manager
│   ├── bookings/                  # Booking lifecycle actions (accept, start, complete)
│   ├── chat/                      # Real-time chat with patient
│   ├── dashboard/                 # Metric summary cards
│   ├── earnings/                  # Payout request dialog & bank account manager
│   ├── jobs/                      # Open job feed
│   ├── profile/                   # Worker biography & hourly rate editor
│   ├── reviews/                   # Patient feedback and rating breakdown
│   └── verification/              # Document verification upload
├── lib/                           # Axios apiClient, date utilities
├── providers/                     # QueryClient & Socket providers
├── stores/                        # Zustand stores (auth, chat, availability, ui)
└── types/                         # TypeScript interfaces
```
