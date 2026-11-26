'use client';

import { useState } from 'react';
import { useCancelBooking } from '../hooks/use-bookings';

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState('');
  const cancelMutation = useCancelBooking();

  if (confirming) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
        <p className="mb-1 text-sm font-medium text-red-700">Cancel this booking?</p>
        <p className="mb-3 text-xs text-red-600/80">
          The client will be refunded in full and a cancellation strike will be logged on your account.
        </p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for cancelling"
          rows={2}
          className="mb-3 w-full rounded-xl border border-red-200 bg-white px-3.5 py-2.5 text-sm text-landing-ink placeholder:text-landing-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-red-400/40"
        />
        <div className="flex gap-2">
          <button
            onClick={() => cancelMutation.mutate({ id: bookingId, reason }, { onSuccess: () => setConfirming(false) })}
            disabled={!reason.trim() || cancelMutation.isPending}
            className="flex-1 rounded-full bg-red-600 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {cancelMutation.isPending ? 'Cancelling...' : 'Confirm cancel'}
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="flex-1 rounded-full border border-landing-border py-2.5 text-sm font-medium text-landing-ink hover:bg-landing-bg-alt"
          >
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
    >
      Cancel booking
    </button>
  );
}
