'use client';

import { useState } from 'react';
import { useDisputeBooking } from '../hooks/use-bookings';

export function DisputeBookingButton({ bookingId }: { bookingId: string }) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState('');
  const disputeMutation = useDisputeBooking();

  if (open) {
    return (
      <div className="rounded-2xl border border-[--color-pending]/30 bg-[--color-pending]/5 p-4">
        <p className="mb-2 text-sm font-medium text-[--color-pending]">Raise a dispute</p>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the issue — our team will review and follow up"
          rows={3}
          className="mb-3 w-full rounded-xl border border-[--color-pending]/30 bg-white px-3.5 py-2.5 text-sm text-landing-ink placeholder:text-landing-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-[--color-pending]/40"
        />
        <div className="flex gap-2">
          <button
            onClick={() => disputeMutation.mutate({ id: bookingId, description }, { onSuccess: () => setOpen(false) })}
            disabled={!description.trim() || disputeMutation.isPending}
            className="flex-1 rounded-full bg-[--color-pending] py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            {disputeMutation.isPending ? 'Submitting...' : 'Submit dispute'}
          </button>
          <button
            onClick={() => setOpen(false)}
            className="flex-1 rounded-full border border-landing-border py-2.5 text-sm font-medium text-landing-ink hover:bg-landing-bg-alt"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setOpen(true)}
      className="rounded-full border border-landing-border px-3.5 py-1.5 text-xs font-medium text-landing-ink hover:bg-landing-bg-alt"
    >
      Raise a dispute
    </button>
  );
}
