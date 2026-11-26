# Curantis Health Worker — API Endpoints Reference

> Authoritative reference for every backend endpoint, query payload, and WebSocket event utilized by the Health Worker & Student portal (`health-worker`).

---

## 📋 Table of Contents

- [Conventions](#-conventions)
- [1. Authentication & Session](#1-authentication--session)
- [2. User Identity & Worker Profile](#2-user-identity--worker-profile)
- [3. Availability & Scheduling](#3-availability--scheduling)
- [4. Job Feed & Bookings Lifecycle](#4-job-feed--bookings-lifecycle)
- [5. Earnings & Bank Account Payouts](#5-earnings--bank-account-payouts)
- [6. Verification & Credentials](#6-verification--credentials)
- [7. In-App Chat & WebSocket Events](#7-in-app-chat--websocket-events)
- [8. Notifications](#8-notifications)

---

## 🔧 Conventions

- **Base URL**: `process.env.NEXT_PUBLIC_API_URL` (Defaults to `http://localhost:5000/api/v1`).
- **Authorization**: All authenticated requests pass `Authorization: Bearer <accessToken>` via Axios interceptor in `lib/api-client.ts`.
- **Response Shape**: Responses from the server are enveloped in `{ success: true, data: T, meta?: ... }`. Axios calls unwrap `.data.data`.
- **Money Representation**: Financial amounts are returned in **Kobo** as strings. The frontend converts to Naira using `koboToNaira()` for display.

---

## 1. Authentication & Session

| Method | Path | Payload | Auth Required | Description |
|---|---|---|:---:|---|
| `POST` | `/auth/login` | `{ identifier, password, role: 'HW' \| 'HS' }` | ❌ | Returns `{ accessToken }` and sets httpOnly `refresh_token` cookie |
| `POST` | `/auth/register` | `{ email, phone, password, role: 'HW' \| 'HS' }` | ❌ | Creates user account, sends 6-digit OTP |
| `POST` | `/auth/otp/verify` | `{ identifier, code }` | ❌ | Verifies 6-digit registration OTP |
| `POST` | `/auth/otp/resend` | `{ identifier }` | ❌ | Resends 6-digit registration OTP |
| `POST` | `/auth/refresh` | `(cookie)` | ❌ | Automatically called on 401 to mint fresh access token |
| `POST` | `/auth/logout` | `(cookie)` | Auth | Revokes refresh token in database and clears session |
| `GET` | `/auth/session` | `(cookie)` | ❌ | Retrieves access token after Google OAuth handoff |
| `GET` | `/auth/google?state=worker` | None (Redirect) | ❌ | Initiates Google OAuth flow specifically for worker role |

---

## 2. User Identity & Worker Profile

| Method | Path | Payload | Auth Required | Description |
|---|---|---|:---:|---|
| `GET` | `/users/me` | None | Auth | Returns authenticated user object (`id`, `email`, `role`, `status`) |
| `GET` | `/workers/me` | None | HW / HS | Returns worker profile details, hourly rate in Kobo, skills, bio, verification status |
| `PATCH` | `/workers/me` | `{ bio, hourlyRateKobo, skills, languages }` | HW / HS | Updates worker bio and public profile |
| `POST` | `/users/me/avatar` | `{ mimeType, fileSize }` | Auth | Requests signed Cloudinary upload URL for profile picture |

---

## 3. Availability & Scheduling

| Method | Path | Payload | Auth Required | Description |
|---|---|---|:---:|---|
| `GET` | `/availability/slots` | None | HW / HS | Fetches weekly recurring slots (`dayOfWeek: 0-6`, `startTime`, `endTime`) |
| `POST` | `/availability/slots` | `{ slots: AvailabilitySlot[] }` | HW / HS | Sets recurring availability schedule |
| `GET` | `/availability/blocks` | None | HW / HS | Fetches blackout dates and time-off blocks |
| `POST` | `/availability/blocks` | `{ startDate, endDate, reason }` | HW / HS | Adds a blackout block |
| `DELETE`| `/availability/blocks/:id`| None | HW / HS | Deletes a blackout block |

---

## 4. Job Feed & Bookings Lifecycle

| Method | Path | Payload | Auth Required | Description |
|---|---|---|:---:|---|
| `GET` | `/bookings` | `?status=PENDING&page=1` | HW / HS | Lists job requests and historical bookings |
| `GET` | `/bookings/:id` | None | HW / HS | Detailed booking view with client address and care requirements |
| `PATCH`| `/bookings/:id/accept` | None | HW / HS | Accepts an incoming booking request |
| `PATCH`| `/bookings/:id/reject` | `{ reason: string }` | HW / HS | Declines an incoming booking request |
| `PATCH`| `/bookings/:id/start` | None | HW / HS | Marks care delivery started upon arrival |
| `PATCH`| `/bookings/:id/complete`| None | HW / HS | Marks booking completed, starting the escrow release window |

---

## 5. Earnings & Bank Account Payouts

| Method | Path | Payload | Auth Required | Description |
|---|---|---|:---:|---|
| `GET` | `/workers/earnings` | None | HW / HS | Gets total earned, available balance, escrow pending, payout history |
| `GET` | `/workers/bank-accounts` | None | HW / HS | Lists registered Nigerian bank accounts |
| `POST` | `/workers/bank-accounts` | `{ bankCode, accountNumber, accountName }` | HW / HS | Saves a new bank account for withdrawals |
| `POST` | `/payments/payout-request` | `{ amountKobo, bankAccountId }` | HW / HS | Requests withdrawal to default bank account |

---

## 6. Verification & Credentials

| Method | Path | Payload | Auth Required | Description |
|---|---|---|:---:|---|
| `GET` | `/verification/status` | None | HW / HS | Checks current verification status (`PENDING`, `VERIFIED`, `REJECTED`) |
| `POST` | `/verification/submit` | `{ nin, idDocUrl, selfieUrl }` | HW / HS | Submits NIN and verification documents for administrative review |

---

## 7. In-App Chat & WebSocket Events

### REST Endpoints
- `GET /chat/conversations` — Active conversation list with latest message previews.
- `GET /chat/conversations/:id/messages` — Paginated message history.
- `POST /chat/upload-url` — Signed URL for sending photos/documents in chat.

### WebSocket Connection
- **URL**: `${NEXT_PUBLIC_WS_URL}/chat` (e.g. `http://localhost:5000/chat`).
- **Handshake**: `{ auth: { token: accessToken } }`.
- **Client Events**: `chat:join`, `chat:leave`, `chat:send`, `chat:typing`.
- **Server Events**: `chat:message`, `chat:typing`, `chat:presence`.

---

## 8. Notifications

- `GET /notifications` — Fetches in-app notifications.
- `PATCH /notifications/:id/read` — Marks notification as read.
