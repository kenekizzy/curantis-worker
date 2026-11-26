'use client';

import { useBookingLogsQuery } from '../hooks/use-bookings';
import { IconClipboard } from '@/components/shared/icons';

const EVENT_LABELS: Record<string, string> = {
  CREATED: 'Booking requested',
  ACCEPTED: 'Accepted by worker',
  DECLINED: 'Declined by worker',
  CONFIRMED: 'Payment confirmed',
  STARTED: 'Job started',
  COMPLETED: 'Job completed',
  CANCELLED: 'Booking cancelled',
  DISPUTED: 'Dispute raised',
};

export function BookingLogs({ bookingId }: { bookingId: string }) {
  const { data: logs, isLoading } = useBookingLogsQuery(bookingId);

  if (isLoading) return <div className="h-20 animate-pulse rounded-2xl border border-landing-border bg-white" />;
  if (!logs || logs.length === 0) return null;

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-5">
      <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-landing-ink">
        <IconClipboard className="h-4 w-4 text-landing-accent" /> Activity
      </p>
      <div className="space-y-2.5">
        {logs.map((log) => (
          <div key={log.id} className="flex items-center justify-between text-xs">
            <span className="text-landing-ink">{EVENT_LABELS[log.eventType] ?? log.eventType}</span>
            <span className="text-landing-ink-soft">{new Date(log.createdAt).toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
