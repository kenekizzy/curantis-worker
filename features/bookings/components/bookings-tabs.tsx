'use client';

import { useState } from 'react';
import { useBookingsQuery } from '../hooks/use-bookings';
import { BookingCard } from './booking-card';

const TABS = [
  { label: 'All Jobs', status: 'ALL' },
  { label: 'New Requests', status: 'PENDING' },
  { label: 'Upcoming', status: 'CONFIRMED' },
  { label: 'Active (In-Progress)', status: 'IN_PROGRESS' },
  { label: 'Completed', status: 'COMPLETED' },
  { label: 'Cancelled / Disputed', status: 'CANCELLED' },
];

export function BookingsTabs() {
  const [activeTab, setActiveTab] = useState(TABS[0]!.status);
  const { data: bookings, isLoading } = useBookingsQuery(activeTab);

  const safeBookings = Array.isArray(bookings) ? bookings : [];

  return (
    <div>
      {/* Scrollable Tabs Bar */}
      <div className="mb-6 flex overflow-x-auto gap-1 border-b border-landing-border no-scrollbar pb-0.5">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.status;

          return (
            <button
              key={tab.status}
              type="button"
              onClick={() => setActiveTab(tab.status)}
              className={`shrink-0 border-b-2 px-4 py-2.5 text-xs font-bold transition-all ${
                isActive
                  ? 'border-landing-accent text-landing-accent'
                  : 'border-transparent text-landing-ink-soft hover:text-landing-ink'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <BookingsSkeleton />
      ) : safeBookings.length > 0 ? (
        <div className="space-y-4">
          {safeBookings.map((b) => (
            <BookingCard key={b.id} booking={b} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-landing-border bg-landing-bg-alt/20 p-10 text-center">
          <p className="text-sm font-bold text-landing-ink">No bookings found</p>
          <p className="mt-1 text-xs text-landing-ink-soft">
            {activeTab === 'PENDING'
              ? 'You have no new job requests from clients right now.'
              : activeTab === 'IN_PROGRESS'
              ? 'No active jobs currently in progress.'
              : 'There are no bookings matching this tab.'}
          </p>
        </div>
      )}
    </div>
  );
}

function BookingsSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-32 animate-pulse rounded-2xl border border-landing-border bg-white" />
      ))}
    </div>
  );
}
