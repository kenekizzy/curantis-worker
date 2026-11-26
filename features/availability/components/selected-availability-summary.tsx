'use client';

import { useMemo } from 'react';
import { format } from 'date-fns';
import { useAvailabilityStore } from '@/stores/availability.store';
import { useProfileQuery } from '@/features/profile/hooks/use-profile';
import { IconCalendar, IconClock, IconCheck } from '@/components/shared/icons';

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function SelectedAvailabilitySummary() {
  const draftSlots = useAvailabilityStore((s) => s.draftSlots);
  const blocks = useAvailabilityStore((s) => s.blocks);
  const { data: profile } = useProfileQuery();
  const isAvailable = profile?.isAvailable ?? true;

  // Calculate total weekly working hours
  const totalWeeklyHours = useMemo(() => {
    if (!Array.isArray(draftSlots)) return 0;
    return draftSlots.reduce((acc, slot) => {
      if (!slot || !slot.startTime || !slot.endTime) return acc;
      const startParts = String(slot.startTime).split(':').map(Number);
      const endParts = String(slot.endTime).split(':').map(Number);
      const startH = startParts[0] ?? 0;
      const startM = startParts[1] ?? 0;
      const endH = endParts[0] ?? 0;
      const endM = endParts[1] ?? 0;

      let diff = (endH * 60 + endM) - (startH * 60 + startM);
      if (diff < 0) diff += 24 * 60; // Overlapping midnight
      return acc + diff / 60;
    }, 0);
  }, [draftSlots]);

  // Group slots with identical working hours
  const activeScheduleGroups = useMemo(() => {
    if (!Array.isArray(draftSlots)) return [];
    const sorted = [...draftSlots].sort((a, b) => (a?.dayOfWeek ?? 0) - (b?.dayOfWeek ?? 0));
    if (sorted.length === 0) return [];

    const result: { days: string[]; timeRange: string; hoursPerDay: number }[] = [];

    sorted.forEach((slot) => {
      if (!slot) return;
      const dayName = SHORT_DAYS[slot.dayOfWeek] ?? 'Day';
      const timeRange = `${slot.startTime} – ${slot.endTime}`;

      const startParts = String(slot.startTime).split(':').map(Number);
      const endParts = String(slot.endTime).split(':').map(Number);
      const startH = startParts[0] ?? 0;
      const startM = startParts[1] ?? 0;
      const endH = endParts[0] ?? 0;
      const endM = endParts[1] ?? 0;

      let diff = (endH * 60 + endM) - (startH * 60 + startM);
      if (diff < 0) diff += 24 * 60;
      const hoursPerDay = Math.round((diff / 60) * 10) / 10;

      const lastGroup = result[result.length - 1];
      if (lastGroup && lastGroup.timeRange === timeRange) {
        lastGroup.days.push(dayName);
      } else {
        result.push({ days: [dayName], timeRange, hoursPerDay });
      }
    });

    return result;
  }, [draftSlots]);

  // Format date helper safely - ALWAYS returns a string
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

  const safeBlocks = Array.isArray(blocks) ? blocks : [];
  const safeDraftSlots = Array.isArray(draftSlots) ? draftSlots : [];

  return (
    <div className="overflow-hidden rounded-2xl border border-landing-border bg-gradient-to-br from-white via-landing-bg-alt/30 to-landing-bg/50 p-6 shadow-sm">
      {/* Top Banner Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-landing-border/60 pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-landing-accent">
            Availability Overview
          </span>
          <h3 className="text-lg font-bold text-landing-ink">Selected Working & Off-Days</h3>
        </div>

        <div className="flex items-center gap-2">
          {/* Pause Status Badge */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isAvailable
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-amber-100 text-amber-800 border border-amber-300'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            {isAvailable ? 'Active & Bookable' : 'Currently Paused'}
          </span>

          {/* Weekly Hours Badge */}
          <span className="inline-flex items-center gap-1 rounded-full bg-landing-accent/10 px-3 py-1 text-xs font-bold text-landing-accent border border-landing-accent/20">
            <IconClock className="h-3.5 w-3.5" />
            {totalWeeklyHours.toFixed(1)} hrs / week
          </span>
        </div>
      </div>

      {/* Grid: Working Days Box & Blocked Off Dates Box */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {/* Working Hours Box */}
        <div className="rounded-xl border border-landing-border/70 bg-white/80 p-4 backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-landing-ink">
              <IconCheck className="h-4 w-4 text-emerald-600" /> Active Working Hours
            </h4>
            <span className="text-[11px] font-medium text-landing-ink-soft">
              {safeDraftSlots.length} {safeDraftSlots.length === 1 ? 'day' : 'days'} active
            </span>
          </div>

          {safeDraftSlots.length === 0 ? (
            <div className="rounded-lg bg-amber-50 p-3 text-center text-xs text-amber-800 border border-amber-200">
              ⚠️ No working days selected. You won&rsquo;t appear in client search results.
            </div>
          ) : (
            <div className="space-y-2">
              {activeScheduleGroups.map((group, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-lg bg-landing-bg-alt/60 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-landing-ink">
                      {group.days.length > 2 && group.days[0] === 'Mon' && group.days[group.days.length - 1] === 'Fri'
                        ? 'Mon – Fri'
                        : group.days.join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-landing-ink-soft">{group.timeRange}</span>
                    <span className="rounded bg-landing-accent/15 px-1.5 py-0.5 text-[10px] font-bold text-landing-accent">
                      {group.hoursPerDay}h
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Blocked Dates Box */}
        <div className="rounded-xl border border-landing-border/70 bg-white/80 p-4 backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-landing-ink">
              <IconCalendar className="h-4 w-4 text-landing-accent" /> Upcoming Blocked Dates
            </h4>
            <span className="text-[11px] font-medium text-landing-ink-soft">
              {safeBlocks.length} {safeBlocks.length === 1 ? 'block' : 'blocks'} scheduled
            </span>
          </div>

          {safeBlocks.length === 0 ? (
            <div className="rounded-lg bg-landing-bg-alt/40 p-3 text-center text-xs text-landing-ink-soft border border-landing-border/40">
              ✨ No upcoming time-off. You are available on all active working days.
            </div>
          ) : (
            <div className="space-y-2">
              {safeBlocks.slice(0, 3).map((block) => (
                <div
                  key={block.id}
                  className="flex items-center justify-between rounded-lg bg-landing-bg-alt/60 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-landing-ink truncate">
                      {formatDateString(block.startDate)} – {formatDateString(block.endDate)}
                    </p>
                    {typeof block.reason === 'string' && block.reason && (
                      <p className="text-[10px] text-landing-ink-soft truncate">{block.reason}</p>
                    )}
                  </div>
                  <span className="shrink-0 rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                    Unavailable
                  </span>
                </div>
              ))}
              {safeBlocks.length > 3 && (
                <p className="text-center text-[11px] font-medium text-landing-ink-soft pt-1">
                  +{safeBlocks.length - 3} more blocked periods below
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
