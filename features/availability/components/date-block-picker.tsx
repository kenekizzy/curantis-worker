'use client';

import { useState, useMemo } from 'react';
import { format, differenceInCalendarDays } from 'date-fns';
import { useAvailabilityStore } from '@/stores/availability.store';
import { useAddBlockMutation, useDeleteBlockMutation } from '../hooks/use-availability';
import { IconCalendar, IconCheck } from '@/components/shared/icons';

export function DateBlockPicker() {
  const blocks = useAvailabilityStore((s) => s.blocks);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const addBlockMutation = useAddBlockMutation();
  const deleteBlockMutation = useDeleteBlockMutation();

  const submit = () => {
    if (!startDate || !endDate) return;
    addBlockMutation.mutate(
      { startDate, endDate, reason: reason || undefined },
      {
        onSuccess: () => {
          setStartDate('');
          setEndDate('');
          setReason('');
        },
      },
    );
  };

  // Safe Date Formatting helper - ALWAYS returns a string
  const formatDateString = (dateInput: unknown): string => {
    if (!dateInput) return '';
    try {
      const dateStr = typeof dateInput === 'string' ? dateInput : String(dateInput);
      const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
      if (isNaN(d.getTime())) return '';
      return format(d, 'MMM d, yyyy');
    } catch {
      return '';
    }
  };

  // Calculate live selected date range details
  const selectedRangeDetails = useMemo(() => {
    if (!startDate || !endDate) return null;
    try {
      const start = new Date(`${startDate}T00:00:00`);
      const end = new Date(`${endDate}T00:00:00`);
      const daysDiff = differenceInCalendarDays(end, start) + 1;
      if (isNaN(daysDiff) || daysDiff <= 0) return null;

      return {
        startFormatted: format(start, 'EEE, MMM d, yyyy'),
        endFormatted: format(end, 'EEE, MMM d, yyyy'),
        days: daysDiff,
      };
    } catch {
      return null;
    }
  }, [startDate, endDate]);

  const safeBlocks = Array.isArray(blocks) ? blocks : [];

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-landing-ink">
          <IconCalendar className="h-5 w-5 text-landing-accent" /> Blocked Off Dates & Time Away
        </h2>
        <p className="mt-1 text-xs text-landing-ink-soft">
          Block off holidays, medical leave, or personal time away — clients won&rsquo;t be able to book you during these dates.
        </p>
      </div>

      {/* Existing Blocked Dates List */}
      {safeBlocks.length > 0 && (
        <div className="mb-6 space-y-2.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-landing-ink-soft">
            Currently Scheduled Blocked Dates ({safeBlocks.length})
          </label>
          <div className="space-y-2">
            {safeBlocks.map((block) => {
              let durationDays = 0;
              try {
                const sStr = String(block.startDate);
                const eStr = String(block.endDate);
                const s = new Date(sStr.includes('T') ? sStr : `${sStr}T00:00:00`);
                const e = new Date(eStr.includes('T') ? eStr : `${eStr}T00:00:00`);
                durationDays = differenceInCalendarDays(e, s) + 1;
              } catch {
                durationDays = 1;
              }

              return (
                <div
                  key={block.id}
                  className="flex items-center justify-between rounded-xl border border-landing-border/60 bg-landing-bg-alt/40 px-4 py-3 transition-all hover:bg-landing-bg-alt/70"
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-red-500" />
                      <p className="text-sm font-bold text-landing-ink">
                        {formatDateString(block.startDate)} – {formatDateString(block.endDate)}
                      </p>
                      {durationDays > 0 && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                          {durationDays} {durationDays === 1 ? 'day' : 'days'}
                        </span>
                      )}
                    </div>
                    {typeof block.reason === 'string' && block.reason && (
                      <p className="mt-0.5 truncate text-xs text-landing-ink-soft pl-4">{block.reason}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteBlockMutation.mutate(block.id)}
                    disabled={deleteBlockMutation.isPending}
                    className="shrink-0 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 hover:text-red-700 disabled:opacity-50 transition-colors"
                  >
                    {deleteBlockMutation.isPending ? 'Removing...' : 'Remove'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Date Range Selection Box */}
      <div className="rounded-xl border border-landing-border/80 bg-landing-bg-alt/20 p-4">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-landing-ink">
          Add New Blocked Period
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-landing-ink-soft">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-xl border border-landing-border bg-white px-3.5 py-2.5 text-sm text-landing-ink focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 transition-all"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-landing-ink-soft">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-xl border border-landing-border bg-white px-3.5 py-2.5 text-sm text-landing-ink focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 transition-all"
            />
          </div>
        </div>

        <div className="mt-3">
          <label className="mb-1 block text-xs font-medium text-landing-ink-soft">
            Reason for Time Off (Optional)
          </label>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Annual Vacation, Training Workshop, Personal Leave"
            className="w-full rounded-xl border border-landing-border bg-white px-3.5 py-2.5 text-sm text-landing-ink placeholder:text-landing-ink-soft/50 focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 transition-all"
          />
        </div>

        {/* Live Selected Dates Preview Box */}
        {selectedRangeDetails && (
          <div className="mt-4 animate-fade-up rounded-xl border border-landing-accent/30 bg-landing-accent/10 p-3.5 text-xs">
            <div className="flex items-center justify-between font-bold text-landing-ink">
              <span className="flex items-center gap-1.5 text-landing-accent">
                <IconCheck className="h-4 w-4" /> Selected Unavailable Period:
              </span>
              <span className="rounded bg-landing-accent px-2 py-0.5 text-[11px] text-white">
                {selectedRangeDetails.days} {selectedRangeDetails.days === 1 ? 'Day' : 'Days'} Total
              </span>
            </div>
            <p className="mt-1 font-semibold text-landing-ink">
              {selectedRangeDetails.startFormatted} &rarr; {selectedRangeDetails.endFormatted}
            </p>
            <p className="mt-1 text-[11px] text-landing-ink-soft">
              💡 Clients searching for healthcare services during these dates will see you as unavailable.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={submit}
          disabled={!startDate || !endDate || addBlockMutation.isPending}
          className="mt-4 w-full rounded-xl bg-landing-accent py-3 text-sm font-bold text-white shadow-sm hover:bg-landing-accent-strong disabled:opacity-50 transition-all"
        >
          {addBlockMutation.isPending ? 'Adding Blocked Dates...' : 'Confirm & Add Blocked Dates'}
        </button>
      </div>
    </div>
  );
}
