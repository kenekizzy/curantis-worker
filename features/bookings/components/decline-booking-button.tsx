'use client';

import { useDeclineBooking } from '../hooks/use-bookings';

export function DeclineBookingButton({ bookingId }: { bookingId: string }) {
  const declineMutation = useDeclineBooking();

  return (
    <button
      type="button"
      onClick={() => {
        if (confirm('Are you sure you want to decline this job request?')) {
          declineMutation.mutate({ id: bookingId });
        }
      }}
      disabled={declineMutation.isPending}
      className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50 transition-colors"
    >
      {declineMutation.isPending ? 'Declining...' : 'Decline Request'}
    </button>
  );
}
