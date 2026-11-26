
# Current Feature

Forgot Password Flow

## Status

Complete

## Goal

Workers and students who forget their password currently have no way back into their account — the "Forgot password?" text on the login page isn't even a link. This feature adds a two-step self-service reset: request a reset code sent to the account's email/phone, then submit that code alongside a new password to regain access, without ever needing an admin.

## Requirements

- `app/(auth)/forgot-password/page.tsx` — request form (single identifier field: email or phone), reusing `AuthShell`
- `app/(auth)/forgot-password/reset/page.tsx` — code + new password + confirm password form, reads `identifier` from the query string (mirrors the `?identifier=` pattern already used by `register/verify-otp`), includes a resend-code action
- `features/auth/components/forgot-password-form.tsx` and `features/auth/components/reset-password-form.tsx` — react-hook-form + Zod, following the existing `register-form.tsx` pattern
- Wire the dead "Forgot password?" text on `app/(auth)/login/page.tsx` to link to `/forgot-password`
- API calls via the existing `apiClient` — `POST /auth/password/forgot` (request code / resend) and `POST /auth/password/reset` (submit code + new password), matching the `/auth/register` + `/auth/otp/*` naming already established for the register/OTP flow
- Security: the request-code step must never reveal whether an identifier has a matching account (no "account not found" error) — always advance to the code-entry step so the flow can't be used to enumerate registered users

## References

- @context/coding-standards.md
- @context/ai-interaction.md
- @context/overall-project-structure.md
- @context/project-overview.md
- Existing pattern: `features/auth/components/register-form.tsx` + `app/(auth)/register/verify-otp/page.tsx`

## History

- 2026-07-17: Status set to In Progress
- 2026-07-17: Implemented — `features/auth/components/forgot-password-form.tsx` (identifier-only request form; swallows API errors and always advances to the code step to avoid account enumeration), `features/auth/components/reset-password-form.tsx` (code + new password + confirm, resend action), `app/(auth)/forgot-password/page.tsx`, `app/(auth)/forgot-password/reset/page.tsx` (Suspense-wrapped for `useSearchParams`, mirroring `register/verify-otp`). Wired the previously dead "Forgot password?" text on `app/(auth)/login/page.tsx` into a `Link`. Found and fixed a bug while testing: `proxy.ts`'s `isAuthPage` allowlist only matched `/login` and `/register`, so unauthenticated users — the entire target audience for this feature — were redirected away from `/forgot-password` before seeing it; added `/forgot-password` to the allowlist. Verified: `tsc --noEmit` and `npm run build` clean (both new routes generated as static pages), `npm run lint` clean (no new warnings), and a dev-server smoke test confirms both pages return 200 and render their expected content post-fix. No backend exists in this repo to test the actual `/auth/password/forgot` and `/auth/password/reset` calls against — endpoint names follow the existing `/auth/register` + `/auth/otp/*` convention but haven't been confirmed against a live API. Status set to Complete.
