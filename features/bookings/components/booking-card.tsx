'use client';

import Link from 'next/link';
import { Booking } from '../hooks/use-bookings';
import { StartJobButton } from './start-job-button';
import { CompleteJobButton } from './complete-job-button';
import { AcceptBookingButton } from './accept-booking-button';
import { DeclineBookingButton } from './decline-booking-button';
import { formatKobo } from '@/lib/utils';
import { IconMapPin, IconClock, IconArrowRight, IconUser } from '@/components/shared/icons';

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; text: string; border: string }
> = {
  PENDING: { label: 'New Request', bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300' },
  ACCEPTED: { label: 'Awaiting Payment', bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300' },
  CONFIRMED: { label: 'Confirmed (Upcoming)', bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300' },
  IN_PROGRESS: { label: 'In Progress', bg: 'bg-emerald-500 text-white', text: 'text-white', border: 'border-emerald-600' },
  COMPLETED: { label: 'Completed', bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' },
  CANCELLED: { label: 'Cancelled', bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' },
  DISPUTED: { label: 'Disputed', bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' },
};

export function BookingCard({ booking }: { booking: Booking }) {
  if (!booking || typeof booking !== 'object') return null;

  const statusCfg = STATUS_CONFIG[booking.status] ?? {
    label: String(booking.status ?? 'UNKNOWN'),
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    border: 'border-gray-200',
  };

  const formattedPayout = formatKobo(booking.workerAmountKobo ?? booking.totalAmountKobo);

  // Safe String Helpers
  const categoryName = typeof booking.category === 'object' && booking.category !== null
    ? String(booking.category.name ?? 'Healthcare Service')
    : 'Healthcare Service';

  const clientName = typeof booking.clientFirstName === 'string'
    ? booking.clientFirstName
    : booking.clientFirstName ? String(booking.clientFirstName) : '';

  const recipientName = typeof booking.careRecipientName === 'string'
    ? booking.careRecipientName
    : booking.careRecipientName ? String(booking.careRecipientName) : '';

  const careAddress = typeof booking.careAddress === 'string'
    ? booking.careAddress
    : String(booking.careAddress ?? '');

  const durationHours = typeof booking.durationHours === 'number'
    ? booking.durationHours
    : Number(booking.durationHours ?? 0);

  const scheduledStartDate = booking.scheduledStart
    ? new Date(booking.scheduledStart).toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  return (
    <div className="mb-4 rounded-2xl border border-landing-border bg-white p-5 shadow-sm transition-all hover:border-landing-accent/40 hover:shadow-md">
      {/* Header: Service Category & Status Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-landing-border/50 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-landing-ink">{categoryName}</span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}
          >
            {booking.status === 'IN_PROGRESS' && <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />}
            {statusCfg.label}
          </span>
        </div>

        <div className="text-right">
          <span className="text-xs font-medium text-landing-ink-soft">Your Earnings</span>
          <p className="text-base font-bold text-landing-accent">{formattedPayout}</p>
        </div>
      </div>

      {/* Details Grid */}
      <div className="mt-3 space-y-2 text-xs">
        {/* Client / Recipient info */}
        {clientName && (
          <p className="flex items-center gap-1.5 font-semibold text-landing-ink">
            <IconUser className="h-3.5 w-3.5 text-landing-accent shrink-0" />
            Client: {clientName}
            {recipientName && <span className="font-normal text-landing-ink-soft">({recipientName})</span>}
          </p>
        )}

        {/* Schedule & Duration */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-landing-ink-soft">
          {scheduledStartDate && (
            <span className="flex items-center gap-1">
              <IconClock className="h-3.5 w-3.5 text-landing-accent shrink-0" />
              {scheduledStartDate}
            </span>
          )}
          <span className="rounded bg-landing-bg-alt/60 px-2 py-0.5 text-[11px] font-semibold text-landing-ink">
            {durationHours} hrs duration
          </span>
        </div>

        {/* Location */}
        {careAddress && (
          <p className="flex items-center gap-1.5 text-landing-ink-soft truncate">
            <IconMapPin className="h-3.5 w-3.5 text-landing-accent shrink-0" />
            {careAddress}
          </p>
        )}
      </div>

      {/* Footer Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-landing-border/50 pt-3">
        {booking.status === 'PENDING' && (
          <>
            <AcceptBookingButton bookingId={booking.id} />
            <DeclineBookingButton bookingId={booking.id} />
          </>
        )}

        {booking.status === 'CONFIRMED' && <StartJobButton booking={booking} />}
        {booking.status === 'IN_PROGRESS' && <CompleteJobButton bookingId={booking.id} />}

        <Link
          href={`/bookings/${booking.id}`}
          className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-landing-border bg-landing-bg-alt/30 px-3.5 py-2 text-xs font-bold text-landing-ink hover:bg-landing-bg-alt hover:text-landing-accent transition-all"
        >
          View Full Details <IconArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
