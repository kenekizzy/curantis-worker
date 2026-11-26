'use client';

import { useState } from 'react';
import { useResolveAccountQuery, useAddBankAccountMutation } from '../hooks/use-bank-accounts';
import { IconCheck, IconShield } from '@/components/shared/icons';

const BANKS = [
  { code: '058', name: 'GTBank (Guaranty Trust Bank)' },
  { code: '044', name: 'Access Bank' },
  { code: '057', name: 'Zenith Bank' },
  { code: '011', name: 'First Bank of Nigeria' },
  { code: '033', name: 'United Bank for Africa (UBA)' },
  { code: '214', name: 'FCMB (First City Monument Bank)' },
  { code: '50211', name: 'Kuda Microfinance Bank' },
  { code: '035a', name: 'ALAT by Wema' },
];

export function BankAccountForm() {
  const [accountNumber, setAccountNumber] = useState('');
  const [bankCode, setBankCode] = useState('');

  const { data: resolved, isFetching: resolving, isError: resolveFailed } = useResolveAccountQuery(accountNumber, bankCode);
  const addMutation = useAddBankAccountMutation();

  const submit = () => {
    addMutation.mutate(
      { accountNumber, bankCode },
      {
        onSuccess: () => {
          setAccountNumber('');
          setBankCode('');
        },
      },
    );
  };

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h3 className="text-base font-bold text-landing-ink flex items-center gap-2">
          <IconShield className="h-5 w-5 text-landing-accent" /> Add Payout Bank Account
        </h3>
        <p className="mt-0.5 text-xs text-landing-ink-soft">
          Enter your 10-digit NGN bank account details for instant Paystack verification.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-landing-ink-soft">
            Select Bank
          </label>
          <select
            value={bankCode}
            onChange={(e) => setBankCode(e.target.value)}
            className="w-full rounded-xl border border-landing-border bg-white px-3.5 py-2.5 text-sm text-landing-ink focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 transition-all"
          >
            <option value="">-- Choose your bank --</option>
            {BANKS.map((b) => (
              <option key={b.code} value={b.code}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-landing-ink-soft">
            10-Digit NUBAN Account Number
          </label>
          <input
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            maxLength={10}
            placeholder="e.g. 0123456789"
            className="w-full rounded-xl border border-landing-border bg-white px-3.5 py-2.5 text-sm font-mono text-landing-ink placeholder:text-landing-ink-soft/40 focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 transition-all"
          />
        </div>
      </div>

      {resolving && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800 border border-amber-200">
          <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />
          Verifying account with Paystack NUBAN registry...
        </div>
      )}

      {resolveFailed && (
        <div className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700 border border-red-200">
          ⚠️ Could not verify account number with selected bank. Please check details and try again.
        </div>
      )}

      {resolved && (
        <div className="mt-3 flex items-center justify-between rounded-xl bg-emerald-50 p-3.5 text-xs text-emerald-900 border border-emerald-200">
          <div className="flex items-center gap-2">
            <IconCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <div>
              <p className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider">Account Holder Name Verified</p>
              <p className="font-bold text-sm text-emerald-950">{resolved.account_name}</p>
            </div>
          </div>
          <span className="rounded bg-emerald-200/60 px-2 py-1 text-[10px] font-bold text-emerald-800">
            NUBAN OK
          </span>
        </div>
      )}

      <button
        onClick={submit}
        disabled={!resolved || addMutation.isPending}
        className="mt-4 w-full rounded-xl bg-landing-accent py-3 text-sm font-bold text-white shadow-sm hover:bg-landing-accent-strong disabled:opacity-50 transition-all"
      >
        {addMutation.isPending ? 'Adding Bank Account...' : 'Confirm & Save Bank Account'}
      </button>
    </div>
  );
}
