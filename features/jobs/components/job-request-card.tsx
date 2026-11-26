'use client';

import { JobRequest } from '../hooks/use-job-feed';
import { useAuthStore } from '@/stores/auth.store';
import { isCategoryAllowed } from '../utils/check-category-allowed';
import { ResponseCountdown } from './response-countdown';
import { RestrictedCategoryNotice } from '@/components/shared/restricted-category-notice';
import { formatKobo } from '@/lib/utils';
import { IconClock, IconArrowRight, IconMapPin, IconUser } from '@/components/shared/icons';

export function JobRequestCard({
  job,
  onSelect,
}: {
  job: JobRequest;
  onSelect: (id: string) => void;
}) {
  const isStudent = useAuthStore((s) => s.isStudent);
  if (!job || typeof job !== 'object') return null;

  const allowed = isCategoryAllowed(job.category, isStudent);

  const categoryName = typeof job.category === 'object' && job.category !== null
    ? String(job.category.name ?? 'Healthcare Service')
    : 'Healthcare Service';

  const formattedPayout = formatKobo(job.workerAmountKobo ?? job.totalAmountKobo);

  const clientName = typeof job.clientFirstName === 'string'
    ? job.clientFirstName
    : job.clientFirstName ? String(job.clientFirstName) : '';

  const careAddress = typeof job.careAddress === 'string'
    ? job.careAddress
    : String(job.careAddress ?? '');

  const durationHours = typeof job.durationHours === 'number'
    ? job.durationHours
    : Number(job.durationHours ?? 0);

  const scheduledDate = job.scheduledStart
    ? new Date(job.scheduledStart).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div
      className={`mb-4 rounded-2xl border border-landing-border bg-white p-5 shadow-sm transition-all hover:border-landing-accent/40 hover:shadow-md ${
        !allowed ? 'opacity-70 bg-gray-50' : ''
      }`}
    >
      {/* Header: Category & Payout */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-landing-border/50 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-landing-ink">{categoryName}</span>
          {!allowed && (
            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold text-red-700">
              Restricted (HW Only)
            </span>
          )}
          {allowed && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-300">
              New Request
            </span>
          )}
        </div>

        <div className="text-right">
          <span className="text-[11px] font-medium text-landing-ink-soft">Your Earnings</span>
          <p className="text-base font-bold text-landing-accent">{formattedPayout}</p>
        </div>
      </div>

      {/* Details Grid */}
      <div className="mt-3 space-y-2 text-xs">
        {clientName && (
          <p className="flex items-center gap-1.5 font-semibold text-landing-ink">
            <IconUser className="h-3.5 w-3.5 text-landing-accent shrink-0" />
            Client: {clientName}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-landing-ink-soft">
          {scheduledDate && (
            <span className="flex items-center gap-1">
              <IconClock className="h-3.5 w-3.5 text-landing-accent shrink-0" />
              {scheduledDate}
            </span>
          )}
          <span className="rounded bg-landing-bg-alt/60 px-2 py-0.5 text-[11px] font-semibold text-landing-ink">
            {durationHours} hrs shift
          </span>
        </div>

        {careAddress && (
          <p className="flex items-center gap-1.5 text-landing-ink-soft truncate">
            <IconMapPin className="h-3.5 w-3.5 text-landing-accent shrink-0" />
            {careAddress}
          </p>
        )}
      </div>

      {/* Action Bar */}
      {!allowed ? (
        <div className="mt-3">
          <RestrictedCategoryNotice />
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-landing-border/50 pt-3">
          <ResponseCountdown createdAt={job.createdAt} />

          <button
            type="button"
            onClick={() => onSelect(job.id)}
            className="flex items-center gap-1.5 rounded-xl bg-landing-accent px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-landing-accent-strong transition-colors"
          >
            View Details &amp; Respond <IconArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
