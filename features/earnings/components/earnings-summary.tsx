'use client';

import { useEarningsQuery } from '../hooks/use-earnings';
import { formatKobo } from '@/lib/utils';
import { IconWallet, IconLock, IconCheck, IconCalendar } from '@/components/shared/icons';

export function EarningsSummary() {
  const { data, isLoading } = useEarningsQuery();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl border border-landing-border bg-white" />
        ))}
      </div>
    );
  }

  const totalEarnedKobo = data?.totalEarnedKobo ?? data?.totalKobo ?? 0;
  const availableKobo = data?.availableKobo ?? 0;
  const pendingEscrowKobo = data?.pendingEscrowKobo ?? 0;
  const thisMonthKobo = data?.thisMonthKobo ?? 0;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {/* Total Earned */}
      <div className="rounded-2xl border border-landing-border bg-white p-5 shadow-sm transition-all hover:border-landing-accent/30">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-landing-ink-soft">Total Earned</span>
          <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
            <IconWallet className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-xl font-bold text-landing-ink">
          {formatKobo(totalEarnedKobo)}
        </p>
        <p className="mt-1 text-[11px] text-landing-ink-soft">Gross revenue to date</p>
      </div>

      {/* Available for Payout */}
      <div className="rounded-2xl border border-landing-border bg-white p-5 shadow-sm transition-all hover:border-landing-accent/30">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-landing-ink-soft">Available Balance</span>
          <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
            <IconCheck className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-xl font-bold text-emerald-600">
          {formatKobo(availableKobo)}
        </p>
        <p className="mt-1 text-[11px] text-emerald-700 font-medium">Ready for direct payout</p>
      </div>

      {/* Pending Escrow */}
      <div className="rounded-2xl border border-landing-border bg-white p-5 shadow-sm transition-all hover:border-landing-accent/30">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-landing-ink-soft">Pending Escrow</span>
          <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
            <IconLock className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-xl font-bold text-amber-600">
          {formatKobo(pendingEscrowKobo)}
        </p>
        <p className="mt-1 text-[11px] text-amber-700 font-medium">Released after job completion</p>
      </div>

      {/* This Month */}
      <div className="rounded-2xl border border-landing-border bg-white p-5 shadow-sm transition-all hover:border-landing-accent/30">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-landing-ink-soft">This Month</span>
          <div className="rounded-lg bg-landing-accent/10 p-2 text-landing-accent">
            <IconCalendar className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-2 text-xl font-bold text-landing-accent">
          {formatKobo(thisMonthKobo)}
        </p>
        <p className="mt-1 text-[11px] text-landing-ink-soft">Current month revenue</p>
      </div>
    </div>
  );
}
