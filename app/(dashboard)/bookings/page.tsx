import { BookingsTabs } from '@/features/bookings/components/bookings-tabs';

export default function BookingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-landing-ink">Bookings & Job Requests</h1>
        <p className="mt-1 text-sm text-landing-ink-soft">
          Review new client job requests, manage confirmed upcoming shifts, and view past job logs.
        </p>
      </div>

      <BookingsTabs />
    </div>
  );
}
