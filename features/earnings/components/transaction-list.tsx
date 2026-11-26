'use client';

import { useTransactionsQuery } from '../hooks/use-earnings';
import { formatKobo } from '@/lib/utils';
import { IconClipboard, IconCheck, IconClock } from '@/components/shared/icons';

export function TransactionList() {
  const { data: transactions, isLoading } = useTransactionsQuery();

  if (isLoading) {
    return <div className="h-44 animate-pulse rounded-2xl border border-landing-border bg-white" />;
  }

  const safeTransactions = Array.isArray(transactions) ? transactions : [];

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-landing-ink flex items-center gap-2">
            <IconClipboard className="h-5 w-5 text-landing-accent" /> Recent Transactions
          </h3>
          <p className="mt-0.5 text-xs text-landing-ink-soft">
            Job payments, gross totals, and net earnings (10% platform commission deducted).
          </p>
        </div>
      </div>

      {safeTransactions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-landing-border/80 bg-landing-bg-alt/20 p-6 text-center text-xs text-landing-ink-soft">
          💳 No transactions logged yet. Completed client bookings will automatically show up here.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-landing-border/70 text-landing-ink-soft uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Service Category</th>
                <th className="py-2.5 px-3">Gross Total</th>
                <th className="py-2.5 px-3">Net Earnings</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-landing-border/40">
              {safeTransactions.map((t) => {
                const isCompleted = t.status === 'COMPLETED' || t.status === 'SUCCESSFUL';

                return (
                  <tr key={t.id} className="transition-colors hover:bg-landing-bg-alt/30">
                    <td className="py-3 px-3 font-medium text-landing-ink">
                      {new Date(t.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 px-3 font-medium text-landing-ink">
                      {t.categoryName || 'Healthcare Service'}
                    </td>
                    <td className="py-3 px-3 font-mono text-landing-ink-soft">
                      {formatKobo(t.grossKobo)}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-emerald-700">
                      {formatKobo(t.netKobo)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isCompleted ? <IconCheck className="h-3 w-3" /> : <IconClock className="h-3 w-3" />}
                        {t.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 rounded-lg bg-landing-bg-alt/40 p-3 text-[11px] text-landing-ink-soft border border-landing-border/50">
        💡 <strong>Fee structure:</strong> CaregiverNG automatically deducts a 10% platform service fee from gross booking amounts to cover payment processing, insurance, and system infrastructure.
      </div>
    </div>
  );
}
