'use client';

import { useAcceptBooking } from '../hooks/use-bookings';

export function AcceptBookingButton({ bookingId }: { bookingId: string }) {
  const acceptMutation = useAcceptBooking();

  return (
    <button
      type="button"
      onClick={() => acceptMutation.mutate({ id: bookingId })}
      disabled={acceptMutation.isPending}
      className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition-colors"
    >
      {acceptMutation.isPending ? 'Accepting...' : 'Accept Job Request'}
    </button>
  );
}
