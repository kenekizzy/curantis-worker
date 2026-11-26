'use client';

import Link from 'next/link';
import { format } from 'date-fns';
import { useBookingDetailQuery } from '../hooks/use-bookings';
import { StartJobButton } from './start-job-button';
import { CompleteJobButton } from './complete-job-button';
import { AcceptBookingButton } from './accept-booking-button';
import { DeclineBookingButton } from './decline-booking-button';
import { CancelBookingButton } from './cancel-booking-button';
import { DisputeBookingButton } from './dispute-booking-button';
import { BookingLogs } from './booking-logs';
import { formatKobo } from '@/lib/utils';
import { IconArrowLeft, IconMapPin, IconWallet, IconClock, IconUser } from '@/components/shared/icons';

const STATUS_STYLE: Record<string, string> = {
  PENDING: 'bg-amber-100 text-amber-800 border-amber-300',
  ACCEPTED: 'bg-blue-100 text-blue-800 border-blue-300',
  CONFIRMED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  IN_PROGRESS: 'bg-emerald-500 text-white border-emerald-600',
  COMPLETED: 'bg-gray-100 text-gray-700 border-gray-300',
  CANCELLED: 'bg-red-100 text-red-700 border-red-300',
  DISPUTED: 'bg-red-100 text-red-700 border-red-300',
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: 'New Request (Pending)',
  ACCEPTED: 'Accepted (Awaiting Client Payment)',
  CONFIRMED: 'Confirmed (Upcoming Shift)',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  DISPUTED: 'Disputed',
};

export function BookingDetail({ bookingId }: { bookingId: string }) {
  const { data: booking, isLoading } = useBookingDetailQuery(bookingId);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-32 animate-pulse rounded bg-landing-bg-alt" />
        <div className="h-44 animate-pulse rounded-2xl border border-landing-border bg-white" />
        <div className="h-32 animate-pulse rounded-2xl border border-landing-border bg-white" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="rounded-2xl border border-landing-border bg-white p-8 text-center">
        <p className="text-sm font-bold text-landing-ink">Booking not found.</p>
        <Link href="/bookings" className="mt-2 text-xs font-semibold text-landing-accent hover:underline inline-block">
          &larr; Return to Bookings
        </Link>
      </div>
    );
  }

  const canCancel = booking.status === 'CONFIRMED' || booking.status === 'IN_PROGRESS';
  const canDispute = booking.status === 'IN_PROGRESS' || booking.status === 'COMPLETED';

  return (
    <div className="space-y-6">
      <Link
        href="/bookings"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-landing-ink-soft hover:text-landing-accent transition-colors"
      >
        <IconArrowLeft className="h-3.5 w-3.5" /> Back to bookings list
      </Link>

      {/* Main Job Card */}
      <div className="rounded-2xl border border-landing-border bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-landing-border/60 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-landing-accent">
              Job Booking Details
            </span>
            <h1 className="text-xl font-bold text-landing-ink">{booking.category?.name || 'Healthcare Service'}</h1>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold border ${
              STATUS_STYLE[booking.status] ?? 'bg-gray-100 text-gray-700'
            }`}
          >
            {STATUS_LABEL[booking.status] ?? booking.status}
          </span>
        </div>

        {/* Client & Address Info */}
        <div className="mt-4 space-y-2.5 text-xs">
          {booking.clientFirstName && (
            <p className="flex items-center gap-2 font-bold text-landing-ink text-sm">
              <IconUser className="h-4 w-4 text-landing-accent shrink-0" />
              Client: {booking.clientFirstName}
              {booking.careRecipientName && (
                <span className="font-normal text-landing-ink-soft">({booking.careRecipientName})</span>
              )}
            </p>
          )}

          <p className="flex items-start gap-2 text-landing-ink-soft">
            <IconMapPin className="mt-0.5 h-4 w-4 text-landing-accent shrink-0" />
            {booking.careAddress}
          </p>

          {booking.careRequirements && (
            <div className="mt-3 rounded-xl bg-landing-bg-alt/40 p-3.5 border border-landing-border/60 text-xs">
              <p className="font-bold text-landing-ink mb-1">Care Requirements & Special Notes:</p>
              <p className="text-landing-ink-soft">{booking.careRequirements}</p>
            </div>
          )}
        </div>

        {/* Shift Timings Grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-landing-border/60 pt-4 text-xs">
          <div className="flex items-start gap-2">
            <IconClock className="h-4 w-4 text-landing-accent shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-landing-ink-soft">Scheduled Shift Window</p>
              <p className="mt-0.5 font-bold text-landing-ink">
                {format(new Date(booking.scheduledStart), 'EEE, MMM d, yyyy @ h:mm a')} –{' '}
                {format(new Date(booking.scheduledEnd), 'h:mm a')}
              </p>
            </div>
          </div>

          <div>
            <p className="font-semibold text-landing-ink-soft">Total Duration</p>
            <p className="mt-0.5 font-bold text-landing-ink">{booking.durationHours} Hours</p>
          </div>

          {booking.actualStart && (
            <div>
              <p className="font-semibold text-landing-ink-soft">Actual Clock-In</p>
              <p className="mt-0.5 font-bold text-emerald-700">
                {format(new Date(booking.actualStart), 'MMM d, yyyy, h:mm a')}
              </p>
            </div>
          )}

          {booking.actualEnd && (
            <div>
              <p className="font-semibold text-landing-ink-soft">Actual Clock-Out</p>
              <p className="mt-0.5 font-bold text-emerald-700">
                {format(new Date(booking.actualEnd), 'MMM d, yyyy, h:mm a')}
              </p>
            </div>
          )}
        </div>

        {booking.status === 'CANCELLED' && booking.cancellationReason && (
          <div className="mt-4 rounded-xl bg-red-50 p-3.5 text-xs text-red-700 border border-red-200">
            ⚠️ <strong>Cancellation Reason:</strong> {booking.cancellationReason}
          </div>
        )}
      </div>

      {/* Payout Financial Card */}
      <div className="rounded-2xl border border-landing-border bg-white p-6 shadow-sm">
        <p className="mb-3 flex items-center gap-2 text-sm font-bold text-landing-ink">
          <IconWallet className="h-5 w-5 text-landing-accent" /> Financial Payout Breakdown
        </p>

        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-landing-ink-soft">Total Booking Gross Value</span>
            <span className="font-mono font-medium text-landing-ink">{formatKobo(booking.totalAmountKobo)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-landing-ink-soft">CaregiverNG 10% Platform Fee</span>
            <span className="font-mono text-landing-ink-soft">-{formatKobo(booking.platformFeeKobo)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-landing-border pt-2 text-sm font-bold">
            <span className="text-landing-ink">Net Payout to Your Bank</span>
            <span className="font-mono text-landing-accent">{formatKobo(booking.workerAmountKobo)}</span>
          </div>
        </div>

        {booking.escrowReleaseAt && (
          <p className="mt-3 text-[11px] text-landing-ink-soft">
            🔒 Escrow release date: {format(new Date(booking.escrowReleaseAt), 'MMM d, yyyy @ h:mm a')}
          </p>
        )}
      </div>

      {/* Primary Action Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {booking.status === 'PENDING' && (
          <>
            <AcceptBookingButton bookingId={booking.id} />
            <DeclineBookingButton bookingId={booking.id} />
          </>
        )}

        {booking.status === 'CONFIRMED' && <StartJobButton booking={booking} />}
        {booking.status === 'IN_PROGRESS' && <CompleteJobButton bookingId={booking.id} />}
        {canDispute && <DisputeBookingButton bookingId={booking.id} />}
        {canCancel && <CancelBookingButton bookingId={booking.id} />}
      </div>

      {/* Audit Log Timeline */}
      <BookingLogs bookingId={booking.id} />
    </div>
  );
}
