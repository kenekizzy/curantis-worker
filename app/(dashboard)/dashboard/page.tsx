'use client';

import Link from 'next/link';
import { format, isToday, isTomorrow } from 'date-fns';
import { useProfileQuery } from '@/features/profile/hooks/use-profile';
import { useBookingsQuery, Booking } from '@/features/bookings/hooks/use-bookings';
import { useEarningsQuery } from '@/features/earnings/hooks/use-earnings';
import { useRatingSummaryQuery } from '@/features/reviews/hooks/use-reviews';
import { useJobFeed } from '@/features/jobs/hooks/use-job-feed';
import { formatKobo } from '@/lib/utils';
import { IconSearch, IconCheck, IconWallet, IconStar, IconMapPin, IconCalendar, IconClock, IconArrowRight } from '@/components/shared/icons';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function dateLabel(iso: string): string {
  const date = new Date(iso);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'd MMM');
}

function timeRange(booking: Booking): string {
  return `${format(new Date(booking.scheduledStart), 'h:mm a')} – ${format(new Date(booking.scheduledEnd), 'h:mm a')}`;
}

export default function DashboardOverviewPage() {
  const { data: profile } = useProfileQuery();
  const { data: upcoming, isLoading: upcomingLoading } = useBookingsQuery('CONFIRMED');
  const { data: completed } = useBookingsQuery('COMPLETED');
  const { data: earnings } = useEarningsQuery();
  const { data: rating } = useRatingSummaryQuery();
  const { data: jobFeed } = useJobFeed();

  const firstName = profile?.fullName?.split(' ')[0] ?? '';
  const todayCount = upcoming?.filter((b) => isToday(new Date(b.scheduledStart))).length ?? 0;
  const pendingCount = jobFeed?.pages[0]?.data.length ?? 0;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-landing-ink">
            {greeting()}
            {firstName ? `, ${firstName}` : ''} <span aria-hidden>👋</span>
          </h2>
          <p className="mt-1 text-sm text-landing-ink-soft">
            {todayCount > 0 ? `You have ${todayCount} upcoming job${todayCount === 1 ? '' : 's'} today.` : 'No jobs scheduled for today.'}
          </p>
        </div>
        <Link
          href="/jobs"
          className="flex items-center gap-1.5 rounded-full bg-landing-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-landing-accent-strong"
        >
          <IconSearch className="h-4 w-4" /> Browse new jobs
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-landing-border bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-landing-accent/10 text-landing-accent">
            <IconCheck className="h-4.5 w-4.5" />
          </span>
          <p className="mt-4 text-2xl font-bold text-landing-ink">{completed?.length ?? '—'}</p>
          <p className="text-xs text-landing-ink-soft">Jobs Completed</p>
        </div>

        <div className="rounded-2xl border border-landing-border bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-landing-accent/10 text-landing-accent">
            <IconWallet className="h-4.5 w-4.5" />
          </span>
          <p className="mt-4 text-2xl font-bold text-landing-ink">{earnings ? formatKobo(earnings.totalEarnedKobo) : '—'}</p>
          <p className="text-xs text-landing-ink-soft">Total Earned</p>
          {earnings && <p className="mt-1 text-[11px] text-landing-accent">+{formatKobo(earnings.thisMonthKobo)} this month</p>}
        </div>

        <div className="rounded-2xl border border-landing-border bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-landing-accent/10 text-landing-accent">
            <IconSearch className="h-4.5 w-4.5" />
          </span>
          <p className="mt-4 text-2xl font-bold text-landing-ink">{pendingCount}</p>
          <p className="text-xs text-landing-ink-soft">Pending Requests</p>
        </div>

        <div className="rounded-2xl border border-landing-border bg-white p-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-landing-accent/10 text-landing-accent">
            <IconStar className="h-4.5 w-4.5" />
          </span>
          <p className="mt-4 text-2xl font-bold text-landing-ink">{rating && rating.reviewCount > 0 ? rating.avgRating.toFixed(1) : '—'}</p>
          <p className="text-xs text-landing-ink-soft">Rating</p>
          <p className="mt-1 text-[11px] text-landing-ink-soft">{rating ? `${rating.reviewCount} reviews` : 'No reviews yet'}</p>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h3 className="text-base font-semibold text-landing-ink">Upcoming Jobs</h3>
        <Link href="/bookings" className="text-sm font-medium text-landing-accent hover:text-landing-accent-strong">
          View all
        </Link>
      </div>

      <div className="mt-3 space-y-3">
        {upcomingLoading && <div className="h-20 animate-pulse rounded-2xl border border-landing-border bg-white" />}
        {!upcomingLoading && upcoming?.length === 0 && (
          <div className="rounded-2xl border border-landing-border bg-white p-6 text-center text-sm text-landing-ink-soft">
            No upcoming jobs yet — browse the job feed to find your next booking.
          </div>
        )}
        {upcoming?.slice(0, 4).map((booking) => (
          <div key={booking.id} className="flex items-center justify-between rounded-2xl border border-landing-border bg-white p-5">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-landing-ink">{booking.category.name}</p>
                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-medium text-sky-700">Upcoming</span>
              </div>
              <p className="mt-0.5 text-xs text-landing-ink-soft">{booking.clientFirstName}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-landing-ink-soft">
                <span className="flex items-center gap-1">
                  <IconMapPin className="h-3.5 w-3.5" /> {booking.careAddress}
                </span>
                <span className="flex items-center gap-1">
                  <IconCalendar className="h-3.5 w-3.5" /> {dateLabel(booking.scheduledStart)}
                </span>
                <span className="flex items-center gap-1">
                  <IconClock className="h-3.5 w-3.5" /> {timeRange(booking)}
                </span>
              </div>
            </div>
            <p className="text-base font-semibold text-landing-ink">{formatKobo(booking.totalAmountKobo)}</p>
          </div>
        ))}
      </div>

      {earnings && (
        <div className="mt-8 rounded-2xl bg-gradient-to-br from-landing-accent to-landing-accent-strong p-8 text-white">
          <p className="text-sm text-white/80">This month&rsquo;s earnings</p>
          <p className="mt-1 text-3xl font-bold">{formatKobo(earnings.thisMonthKobo)}</p>
          <p className="mt-1 text-sm text-white/80">
            Across {completed?.length ?? 0} completed job{completed?.length === 1 ? '' : 's'} · Released 24 hours after each job
          </p>
          <Link
            href="/earnings"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/25"
          >
            View earnings <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
