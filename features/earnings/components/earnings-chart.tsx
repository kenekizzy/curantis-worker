'use client';

import { useEarningsQuery } from '../hooks/use-earnings';
import { formatKobo } from '@/lib/utils';

export function EarningsChart() {
  const { data } = useEarningsQuery();
  if (!data) return null;

  const trend = Array.isArray(data.monthlyTrend) ? data.monthlyTrend : [];
  const max = Math.max(...trend.map((m) => Number(m.amountKobo) || 0), 1);

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-landing-ink">Monthly Revenue Trend</h3>
          <p className="text-xs text-landing-ink-soft">Overview of revenue earned per month</p>
        </div>

        {trend.length > 0 && (
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            {trend.length} Months Tracked
          </span>
        )}
      </div>

      {trend.length === 0 ? (
        <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-landing-border/80 bg-landing-bg-alt/20 text-center p-4">
          <p className="text-xs font-medium text-landing-ink-soft">
            📊 Monthly earnings trend will populate as you complete client bookings.
          </p>
          <p className="mt-1 text-[11px] text-landing-ink-soft/70">
            Completed jobs automatically update your revenue stats.
          </p>
        </div>
      ) : (
        <div>
          <div className="flex h-36 items-end gap-2 border-b border-landing-border/60 pb-2">
            {trend.map((m) => {
              const amountNum = Number(m.amountKobo) || 0;
              const heightPercent = Math.max((amountNum / max) * 100, 8); // Minimum 8% height for visibility

              return (
                <div key={m.month} className="group relative flex-1 flex flex-col items-center">
                  {/* Tooltip on hover */}
                  <div className="absolute -top-8 hidden rounded-lg bg-landing-dark px-2 py-1 text-[10px] font-bold text-white shadow group-hover:block whitespace-nowrap">
                    {formatKobo(m.amountKobo)}
                  </div>

                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-landing-accent to-landing-accent-strong transition-all duration-300 group-hover:brightness-110"
                    style={{ height: `${heightPercent}%` }}
                  />
                  <span className="mt-2 text-[10px] font-semibold text-landing-ink-soft uppercase tracking-wider">
                    {m.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
