# Worker Phase 6 — Earnings & Bank Accounts

> Earnings dashboard · Transaction history · Bank account management with API name resolve
> **Estimated time:** ~2 days

---

## 📋 Table of Contents

- [Goal](#-goal)
- [Step 1 — Earnings Query](#-step-1--earnings-query)
- [Step 2 — Earnings Summary & Chart](#-step-2--earnings-summary--chart)
- [Step 3 — Transaction List](#-step-3--transaction-list)
- [Step 4 — Bank Account Form with Resolve](#-step-4--bank-account-form-with-resolve)
- [Step 5 — Bank Account List & Default Selection](#-step-5--bank-account-list--default-selection)
- [API Reference](#-api-reference)
- [Verification Checklist](#-verification-checklist)
- [Common Pitfalls](#-common-pitfalls)

---

## 🎯 Goal

Every completed booking from Phase 5 eventually shows up here as money — either pending in the 24-hour escrow hold from backend Phase 6, or available after release. This phase also builds bank account management, including the live account-name resolution against Paystack's API that confirms a worker is adding their own real account before any payout is ever attempted against it.

---

## 🔄 Step 1 — Earnings Query

```typescript
// features/earnings/hooks/use-earnings.ts
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface EarningsSummary {
  totalEarnedKobo: string;
  pendingEscrowKobo: string;
  availableKobo: string;
  thisMonthKobo: string;
  monthlyTrend: { month: string; amountKobo: string }[];
}

export interface Transaction {
  id: string;
  bookingId: string;
  categoryName: string;
  grossKobo: string;
  netKobo: string;
  status: string;
  date: string;
}

export function useEarningsQuery() {
  return useQuery({
    queryKey: ['earnings'],
    queryFn: async () => (await apiClient.get<{ data: EarningsSummary }>('/workers/me/earnings')).data.data,
  });
}

export function useTransactionsQuery() {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: async () => (await apiClient.get<{ data: Transaction[] }>('/workers/me/earnings/transactions')).data.data,
  });
}
```

---

## 💰 Step 2 — Earnings Summary & Chart

```typescript
// features/earnings/components/earnings-summary.tsx
'use client';

import { useEarningsQuery } from '../hooks/use-earnings';

function kobo(v: string) {
  return `₦${(+v / 100).toLocaleString()}`;
}

export function EarningsSummary() {
  const { data, isLoading } = useEarningsQuery();
  if (isLoading || !data) return <div className="h-20 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
        <p className="text-[10px] text-[--color-text-secondary]">Total earned</p>
        <p className="text-base font-medium text-[--color-earning]">{kobo(data.totalEarnedKobo)}</p>
      </div>
      <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
        <p className="text-[10px] text-[--color-text-secondary]">Available</p>
        <p className="text-base font-medium text-[--color-verified]">{kobo(data.availableKobo)}</p>
      </div>
      <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
        <p className="text-[10px] text-[--color-text-secondary]">Pending escrow</p>
        <p className="text-base font-medium text-[--color-pending-pay]">{kobo(data.pendingEscrowKobo)}</p>
      </div>
      <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
        <p className="text-[10px] text-[--color-text-secondary]">This month</p>
        <p className="text-base font-medium">{kobo(data.thisMonthKobo)}</p>
      </div>
    </div>
  );
}
```

```typescript
// features/earnings/components/earnings-chart.tsx
'use client';

import { useEarningsQuery } from '../hooks/use-earnings';

export function EarningsChart() {
  const { data } = useEarningsQuery();
  if (!data) return null;

  const max = Math.max(...data.monthlyTrend.map((m) => +m.amountKobo), 1);

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
      <p className="mb-2 text-xs font-medium text-[--color-text-secondary]">Monthly earnings</p>
      <div className="flex h-12 items-end gap-1">
        {data.monthlyTrend.map((m) => (
          <div key={m.month} className="flex-1 rounded-t bg-[--color-hw-600]"
               style={{ height: `${(+m.amountKobo / max) * 100}%` }} />
        ))}
      </div>
    </div>
  );
}
```

> ⚠️ **The `kobo()` helper is duplicated as a small inline function rather than imported from a shared utility in this excerpt — in the actual codebase, lift this into `lib/utils.ts` as `formatKobo(value: string | bigint): string` and import it everywhere monetary values are displayed.** Every frontend in this project (client, worker, admin) independently formats kobo values; keeping the conversion logic identical across all of them matters more than where exactly the function lives, since a formatting inconsistency between apps (e.g. rounding differently) would look like a real financial discrepancy to a confused user even though it's purely a display bug.

---

## 📋 Step 3 — Transaction List

```typescript
// features/earnings/components/transaction-list.tsx
'use client';

import { useTransactionsQuery } from '../hooks/use-earnings';

function kobo(v: string) {
  return `₦${(+v / 100).toLocaleString()}`;
}

export function TransactionList() {
  const { data: transactions, isLoading } = useTransactionsQuery();

  if (isLoading) return <div className="h-40 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary]">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-[--color-border-tertiary] text-left text-[--color-text-secondary]">
            <th className="p-2">Date</th><th>Service</th><th>Gross</th><th>Net</th>
          </tr>
        </thead>
        <tbody>
          {transactions?.map((t) => (
            <tr key={t.id} className="border-b border-[--color-border-tertiary] last:border-0">
              <td className="p-2 text-[--color-text-secondary]">{new Date(t.date).toLocaleDateString()}</td>
              <td>{t.categoryName}</td>
              <td>{kobo(t.grossKobo)}</td>
              <td className="text-[--color-verified]">{kobo(t.netKobo)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="p-2 text-[10px] text-[--color-text-secondary]">10% platform commission deducted from gross</p>
    </div>
  );
}
```

---

## 🏦 Step 4 — Bank Account Form with Resolve

```typescript
// features/earnings/hooks/use-bank-accounts.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface BankAccount {
  id: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  isDefault: boolean;
}

export function useBankAccountsQuery() {
  return useQuery({
    queryKey: ['bank-accounts'],
    queryFn: async () => (await apiClient.get<{ data: BankAccount[] }>('/workers/me/bank-accounts')).data.data,
  });
}

export function useResolveAccountQuery(accountNumber: string, bankCode: string) {
  return useQuery({
    queryKey: ['resolve-account', accountNumber, bankCode],
    queryFn: async () =>
      (await apiClient.get('/workers/me/bank-accounts/resolve', { params: { accountNumber, bankCode } })).data.data,
    enabled: accountNumber.length === 10 && !!bankCode,
    staleTime: Infinity, // a resolved account number/bank pairing never changes
  });
}

export function useAddBankAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: { accountNumber: string; bankCode: string }) =>
      apiClient.post('/workers/me/bank-accounts', dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bank-accounts'] }),
  });
}
```

```typescript
// features/earnings/components/bank-account-form.tsx
'use client';

import { useState } from 'react';
import { useResolveAccountQuery, useAddBankAccountMutation } from '../hooks/use-bank-accounts';

const BANKS = [
  { code: '058', name: 'GTBank' },
  { code: '044', name: 'Access Bank' },
  { code: '057', name: 'Zenith Bank' },
  { code: '011', name: 'First Bank' },
];

export function BankAccountForm() {
  const [accountNumber, setAccountNumber] = useState('');
  const [bankCode, setBankCode] = useState('');

  const { data: resolved, isFetching: resolving } = useResolveAccountQuery(accountNumber, bankCode);
  const addMutation = useAddBankAccountMutation();

  const submit = () => {
    addMutation.mutate({ accountNumber, bankCode }, {
      onSuccess: () => { setAccountNumber(''); setBankCode(''); },
    });
  };

  return (
    <div className="rounded-[--radius-card] border border-[--color-border-tertiary] p-4">
      <p className="mb-3 text-xs font-medium">Add bank account</p>

      <select value={bankCode} onChange={(e) => setBankCode(e.target.value)}
              className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs">
        <option value="">Select bank</option>
        {BANKS.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
      </select>

      <input value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} maxLength={10}
             placeholder="10-digit account number"
             className="mb-2 w-full rounded-md border px-2.5 py-1.5 text-xs" />

      {resolving && <p className="mb-2 text-[11px] text-[--color-text-secondary]">Verifying account...</p>}
      {resolved && (
        <p className="mb-3 rounded-md bg-[--color-verified]/10 px-2.5 py-1.5 text-xs font-medium text-[--color-verified]">
          {resolved.account_name}
        </p>
      )}

      <button onClick={submit} disabled={!resolved || addMutation.isPending}
              className="w-full rounded-md bg-[--color-hw-600] py-1.5 text-xs font-medium text-white disabled:opacity-50">
        {addMutation.isPending ? 'Adding...' : 'Add account'}
      </button>
    </div>
  );
}
```

> ⚠️ **The "Add account" button stays disabled until `resolved` has a value — a worker cannot submit an unresolved account number.** This is the frontend enforcement of the exact rule backend Phase 6 implements server-side: `addBankAccount` calls Paystack's resolve endpoint before ever saving the account, confirming the number is real and surfacing the actual account holder's name. Requiring resolution to complete before the submit button activates prevents a wasted round trip to a backend call that would fail anyway, and gives the worker visual confirmation of whose name is on the account before they commit.

> ⚠️ **`staleTime: Infinity` on the resolve query is intentional, not an oversight.** A given `(accountNumber, bankCode)` pairing resolves to the same account name every time — there's no reason to ever refetch this once successfully resolved within a session, unlike the earnings or transactions data which genuinely changes over time.

---

## 📇 Step 5 — Bank Account List & Default Selection

```typescript
// features/earnings/components/bank-account-list.tsx
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useBankAccountsQuery, BankAccount } from '../hooks/use-bank-accounts';

export function BankAccountList() {
  const { data: accounts } = useBankAccountsQuery();
  const queryClient = useQueryClient();

  const setDefaultMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/workers/me/bank-accounts/${id}/default`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bank-accounts'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/workers/me/bank-accounts/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bank-accounts'] }),
    onError: (err: any) => alert(err.response?.data?.error?.message ?? 'Could not remove account'),
  });

  return (
    <div className="space-y-2">
      {accounts?.map((acc: BankAccount) => (
        <div key={acc.id} className="flex items-center justify-between rounded-[--radius-card] border border-[--color-border-tertiary] p-3">
          <div>
            <p className="text-xs font-medium">{acc.accountName}</p>
            <p className="text-[11px] text-[--color-text-secondary]">{acc.bankName} · ****{acc.accountNumber.slice(-4)}</p>
          </div>
          <div className="flex items-center gap-2">
            {acc.isDefault ? (
              <span className="rounded-full bg-[--color-hw-100] px-2 py-0.5 text-[10px] text-[--color-hw-900]">Default</span>
            ) : (
              <button onClick={() => setDefaultMutation.mutate(acc.id)} className="text-[11px] text-[--color-hw-600]">
                Set default
              </button>
            )}
            <button onClick={() => deleteMutation.mutate(acc.id)} className="text-[11px] text-red-400">Remove</button>
          </div>
        </div>
      ))}
    </div>
  );
}
```

> ⚠️ **Deleting a bank account surfaces the backend's actual error message via `alert()` rather than a generic toast, specifically because the failure case here is meaningful and rare.** Backend Phase 6's `deleteAccount` blocks removal while a payout is pending against that account — when this happens, the worker needs to understand exactly why, not just see a vague "something went wrong." A simple `alert()` is a pragmatic MVP choice here; swap it for a proper toast/modal component once the design system has one, but don't ship a silently-swallowed error in the meantime.

---

## 📡 API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/workers/me/earnings` | Earnings summary (total, pending, available, monthly trend) |
| GET | `/workers/me/earnings/transactions` | Per-booking transaction history |
| GET | `/workers/me/bank-accounts` | List saved bank accounts |
| GET | `/workers/me/bank-accounts/resolve` | Resolve account name from number + bank code |
| POST | `/workers/me/bank-accounts` | Add and verify a bank account |
| PATCH | `/workers/me/bank-accounts/:id/default` | Set default payout account |
| DELETE | `/workers/me/bank-accounts/:id` | Remove a bank account |

---

## ✅ Verification Checklist

- [ ] Earnings summary cards display correctly converted Naira values for all four categories
- [ ] Monthly earnings chart bar heights are proportional to the largest value in the trend data
- [ ] Transaction list shows gross and net amounts with the 10% commission difference visibly correct
- [ ] Entering a valid 10-digit account number with a bank selected triggers the resolve query and shows the real account holder name
- [ ] The "Add account" button stays disabled until resolution succeeds
- [ ] Setting a non-default account as default correctly demotes the previous default (only one account shows the "Default" badge at a time)
- [ ] Attempting to delete an account with a pending payout shows the backend's actual rejection message, not a generic error
- [ ] The first bank account ever added is automatically marked as default without any explicit action

---

## ⚠️ Common Pitfalls

> **Pitfall: triggering the resolve query on every keystroke instead of only at exactly 10 digits.**
> The `enabled: accountNumber.length === 10 && !!bankCode` guard in `useResolveAccountQuery` is essential — without it, TanStack Query would fire a resolve request on every partial input (1 digit, 2 digits, etc.), hammering the Paystack API and showing a flickering "Verifying..." state that never settles until the full number is typed.

> **Pitfall: not handling the case where Paystack's resolve API itself is down.**
> If the resolve call fails (not because the account is invalid, but because the upstream API errored), `resolved` stays `undefined` and the submit button stays correctly disabled — but the worker sees no error message explaining why, just an endless "Verifying..." spinner if `resolving` state isn't also checked for a timeout. Add an explicit `isError` check on the resolve query and surface a clear "Couldn't verify right now — try again" message rather than leaving the UI stuck.

---

## ➡️ Next Phase

Move to **Worker Phase 7 — Chat**, the real-time messaging feature that lets workers communicate directly with the clients whose bookings flow through everything built in Phases 5 and 6.

---

## References

- @context/coding-standards.md
- @context/overall-project-structure.md
- @context/project-overview.md