'use client';

import { EarningsSummary } from '@/features/earnings/components/earnings-summary';
import { EarningsChart } from '@/features/earnings/components/earnings-chart';
import { TransactionList } from '@/features/earnings/components/transaction-list';
import { BankAccountForm } from '@/features/earnings/components/bank-account-form';
import { BankAccountList } from '@/features/earnings/components/bank-account-list';

export default function EarningsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-landing-ink">Earnings & Payouts</h1>
        <p className="mt-1 text-sm text-landing-ink-soft">
          Track your revenue, monitor escrow releases, view transaction logs, and manage payout bank accounts.
        </p>
      </div>

      <div className="space-y-6">
        <EarningsSummary />
        <EarningsChart />
        <TransactionList />
      </div>

      <div className="pt-4 border-t border-landing-border/60">
        <h2 className="mb-4 text-lg font-bold text-landing-ink">Payout Bank Accounts</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-landing-ink-soft">
              Saved Accounts
            </h3>
            <BankAccountList />
          </div>
          <div>
            <BankAccountForm />
          </div>
        </div>
      </div>
    </div>
  );
}
