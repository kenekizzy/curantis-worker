'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { apiClient } from '@/lib/api-client';
import { useBankAccountsQuery } from '../hooks/use-bank-accounts';
import { IconCheck, IconShield } from '@/components/shared/icons';

interface ApiErrorResponse {
  error?: { message?: string };
}

export function BankAccountList() {
  const { data: accounts, isLoading } = useBankAccountsQuery();
  const queryClient = useQueryClient();

  const setDefaultMutation = useMutation({
    mutationFn: (id: string) => apiClient.patch(`/workers/me/bank-accounts/${id}/default`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bank-accounts'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/workers/me/bank-accounts/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bank-accounts'] }),
    onError: (err: AxiosError<ApiErrorResponse>) =>
      alert(err.response?.data?.error?.message ?? 'Could not remove bank account'),
  });

  if (isLoading) {
    return <div className="h-20 animate-pulse rounded-2xl border border-landing-border bg-white" />;
  }

  const safeAccounts = Array.isArray(accounts) ? accounts : [];

  if (safeAccounts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-landing-border/80 bg-landing-bg-alt/20 p-5 text-center text-xs text-landing-ink-soft">
        🏦 No bank accounts added yet. Add an account below to receive automatic payouts.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {safeAccounts.map((acc) => (
        <div
          key={acc.id}
          className={`flex items-center justify-between rounded-2xl border p-4 transition-all ${
            acc.isDefault
              ? 'border-emerald-300 bg-emerald-50/40 shadow-sm'
              : 'border-landing-border bg-white hover:border-landing-accent/30'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-landing-accent/15 font-bold text-landing-accent">
              🏦
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-landing-ink">{acc.accountName}</p>
                {acc.isDefault && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                    <IconCheck className="h-3 w-3" /> Default Payout
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-landing-ink-soft">
                {acc.bankName || 'Verified Bank'} &bull; <span className="font-mono">•••• {acc.accountNumber.slice(-4)}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!acc.isDefault && (
              <button
                type="button"
                onClick={() => setDefaultMutation.mutate(acc.id)}
                disabled={setDefaultMutation.isPending}
                className="rounded-lg border border-landing-border bg-white px-3 py-1.5 text-xs font-semibold text-landing-ink hover:bg-landing-bg-alt transition-colors"
              >
                Set Default
              </button>
            )}
            <button
              type="button"
              onClick={() => deleteMutation.mutate(acc.id)}
              disabled={deleteMutation.isPending}
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors"
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
