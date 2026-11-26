'use client';

import { useState } from 'react';
import { JobRequest } from '../hooks/use-job-feed';
import { useAcceptBooking, useDeclineBooking } from '../hooks/use-job-actions';
import { formatKobo } from '@/lib/utils';
import { IconArrowLeft, IconMapPin, IconClock, IconUser, IconWallet } from '@/components/shared/icons';

export function JobDetailDrawer({ job, onClose }: { job: JobRequest; onClose: () => void }) {
  const [message, setMessage] = useState('');
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const acceptMutation = useAcceptBooking();
  const declineMutation = useDeclineBooking();

  if (!job) return null;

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
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  if (declining) {
    return (
      <div className="rounded-2xl border border-landing-border bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-landing-ink">Decline Job Request?</h2>
        <p className="mt-1 text-xs text-landing-ink-soft">
          Let the client know why you are unable to take this request — this helps them find another caregiver faster.
        </p>

        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for declining (e.g. Schedule conflict, distance too far)"
          rows={3}
          className="mt-4 mb-4 w-full rounded-xl border border-landing-border bg-landing-bg-alt/30 p-3.5 text-xs text-landing-ink placeholder:text-landing-ink-soft/50 focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 transition-all"
        />

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => declineMutation.mutate({ id: job.id, reason }, { onSuccess: onClose })}
            disabled={!reason.trim() || declineMutation.isPending}
            className="flex-1 rounded-xl bg-red-600 py-3 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50 transition-all"
          >
            {declineMutation.isPending ? 'Declining...' : 'Confirm Decline'}
          </button>
          <button
            type="button"
            onClick={() => setDeclining(false)}
            className="flex-1 rounded-xl border border-landing-border bg-white py-3 text-xs font-semibold text-landing-ink hover:bg-landing-bg-alt transition-colors"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-landing-border bg-white p-6 shadow-sm">
      <button
        type="button"
        onClick={onClose}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-landing-ink-soft hover:text-landing-accent transition-colors"
      >
        <IconArrowLeft className="h-3.5 w-3.5" /> Back to job feed
      </button>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-landing-border/60 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-landing-accent">
            Job Request Details
          </span>
          <h2 className="text-lg font-bold text-landing-ink">{categoryName}</h2>
        </div>
        <div className="text-right">
          <span className="text-[11px] font-medium text-landing-ink-soft">Net Payout</span>
          <p className="text-lg font-bold text-landing-accent">{formattedPayout}</p>
        </div>
      </div>

      {/* Overview Info */}
      <div className="space-y-3 text-xs">
        {clientName && (
          <p className="flex items-center gap-2 font-bold text-landing-ink">
            <IconUser className="h-4 w-4 text-landing-accent shrink-0" />
            Client: {clientName}
          </p>
        )}

        {careAddress && (
          <p className="flex items-start gap-2 text-landing-ink-soft">
            <IconMapPin className="mt-0.5 h-4 w-4 text-landing-accent shrink-0" />
            Location: {careAddress}
          </p>
        )}

        {scheduledDate && (
          <div className="flex items-center gap-2 text-landing-ink-soft">
            <IconClock className="h-4 w-4 text-landing-accent shrink-0" />
            <span>Scheduled: <strong className="text-landing-ink">{scheduledDate}</strong> ({durationHours} hrs duration)</span>
          </div>
        )}
      </div>

      {/* Acceptance Message Field */}
      <div className="pt-2">
        <label className="mb-1 block text-xs font-semibold text-landing-ink-soft">
          Optional Acceptance Note to Client
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="e.g. Hello! I am looking forward to caring for your family member."
          rows={2}
          className="w-full rounded-xl border border-landing-border bg-landing-bg-alt/30 p-3 text-xs text-landing-ink placeholder:text-landing-ink-soft/50 focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 transition-all"
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => acceptMutation.mutate({ id: job.id, message }, { onSuccess: onClose })}
          disabled={acceptMutation.isPending}
          className="flex-1 rounded-xl bg-landing-accent py-3 text-xs font-bold text-white shadow-sm hover:bg-landing-accent-strong disabled:opacity-50 transition-all"
        >
          {acceptMutation.isPending ? 'Accepting Request...' : 'Accept Job Request'}
        </button>
        <button
          type="button"
          onClick={() => setDeclining(true)}
          disabled={declineMutation.isPending}
          className="flex-1 rounded-xl border border-red-200 bg-red-50 py-3 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50 transition-colors"
        >
          Decline
        </button>
      </div>
    </div>
  );
}
