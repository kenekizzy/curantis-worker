'use client';

import { useAvailabilityStore } from '@/stores/availability.store';
import { IconClock, IconCheck } from '@/components/shared/icons';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function WeeklyScheduleEditor() {
  const draftSlots = useAvailabilityStore((s) => s.draftSlots);
  const updateDraft = useAvailabilityStore((s) => s.updateDraft);

  const toggleDay = (dayOfWeek: number) => {
    const exists = draftSlots.some((s) => s.dayOfWeek === dayOfWeek);
    if (exists) {
      updateDraft(draftSlots.filter((s) => s.dayOfWeek !== dayOfWeek));
    } else {
      updateDraft([...draftSlots, { dayOfWeek, startTime: '08:00', endTime: '18:00' }]);
    }
  };

  const updateTime = (dayOfWeek: number, field: 'startTime' | 'endTime', value: string) => {
    updateDraft(draftSlots.map((s) => (s.dayOfWeek === dayOfWeek ? { ...s, [field]: value } : s)));
  };

  // Quick Action Presets
  const selectWeekdays = () => {
    const weekdays = [1, 2, 3, 4, 5];
    const newSlots = weekdays.map((dayOfWeek) => {
      const existing = draftSlots.find((s) => s.dayOfWeek === dayOfWeek);
      return existing || { dayOfWeek, startTime: '08:00', endTime: '18:00' };
    });
    updateDraft(newSlots);
  };

  const selectAllDays = () => {
    const newSlots = [0, 1, 2, 3, 4, 5, 6].map((dayOfWeek) => {
      const existing = draftSlots.find((s) => s.dayOfWeek === dayOfWeek);
      return existing || { dayOfWeek, startTime: '08:00', endTime: '18:00' };
    });
    updateDraft(newSlots);
  };

  const clearAllDays = () => {
    updateDraft([]);
  };

  const activeSlots = draftSlots.slice().sort((a, b) => a.dayOfWeek - b.dayOfWeek);

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-landing-ink">
            <IconClock className="h-5 w-5 text-landing-accent" /> Weekly Schedule Editor
          </h2>
          <p className="mt-1 text-xs text-landing-ink-soft">
            Select the days you are available for work and define your shift hours.
          </p>
        </div>

        {/* Quick Action Presets */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={selectWeekdays}
            className="rounded-lg border border-landing-border bg-landing-bg-alt/50 px-2.5 py-1 text-[11px] font-semibold text-landing-ink hover:bg-landing-bg-alt transition-colors"
          >
            Mon – Fri
          </button>
          <button
            type="button"
            onClick={selectAllDays}
            className="rounded-lg border border-landing-border bg-landing-bg-alt/50 px-2.5 py-1 text-[11px] font-semibold text-landing-ink hover:bg-landing-bg-alt transition-colors"
          >
            All Days
          </button>
          <button
            type="button"
            onClick={clearAllDays}
            className="rounded-lg border border-red-200 bg-red-50/50 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-100 transition-colors"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Day Pills Grid */}
      <div className="flex flex-wrap gap-2 mb-5">
        {DAYS.map((label, dayOfWeek) => {
          const active = draftSlots.some((s) => s.dayOfWeek === dayOfWeek);
          return (
            <button
              key={dayOfWeek}
              type="button"
              onClick={() => toggleDay(dayOfWeek)}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                active
                  ? 'border-2 border-landing-accent bg-landing-accent text-white shadow-md shadow-landing-accent/20 scale-[1.02]'
                  : 'border border-landing-border bg-landing-bg-alt/40 text-landing-ink-soft hover:bg-landing-bg-alt hover:text-landing-ink'
              }`}
            >
              {active && <IconCheck className="h-3.5 w-3.5" />}
              {label}
            </button>
          );
        })}
      </div>

      {/* Active Shift Time Rows */}
      {activeSlots.length === 0 ? (
        <div className="rounded-xl border border-dashed border-landing-border p-6 text-center text-xs text-landing-ink-soft">
          No active working days selected. Tap any day pill above to set working hours.
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-landing-ink-soft px-1">
            <span>Working Day</span>
            <span>Shift Hours (Start &rarr; End)</span>
          </div>

          {activeSlots.map((slot) => {
            const startParts = slot.startTime.split(':').map(Number);
            const endParts = slot.endTime.split(':').map(Number);
            const startH = startParts[0] ?? 0;
            const startM = startParts[1] ?? 0;
            const endH = endParts[0] ?? 0;
            const endM = endParts[1] ?? 0;

            let diff = (endH * 60 + endM) - (startH * 60 + startM);
            if (diff < 0) diff += 24 * 60;
            const hoursPerDay = Math.round((diff / 60) * 10) / 10;
            const dayLabel = DAYS[slot.dayOfWeek] ?? 'Day';

            return (
              <div
                key={slot.dayOfWeek}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-landing-border/60 bg-landing-bg-alt/30 px-4 py-3 transition-all hover:border-landing-accent/40"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-landing-accent/15 font-bold text-xs text-landing-accent">
                    {dayLabel}
                  </span>
                  <span className="text-xs font-semibold text-landing-ink">
                    {slot.dayOfWeek === 0 || slot.dayOfWeek === 6 ? 'Weekend Shift' : 'Weekday Shift'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) => updateTime(slot.dayOfWeek, 'startTime', e.target.value)}
                    className="rounded-lg border border-landing-border bg-white px-2.5 py-1.5 text-xs font-mono font-medium text-landing-ink focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20"
                  />
                  <span className="text-xs font-medium text-landing-ink-soft">to</span>
                  <input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) => updateTime(slot.dayOfWeek, 'endTime', e.target.value)}
                    className="rounded-lg border border-landing-border bg-white px-2.5 py-1.5 text-xs font-mono font-medium text-landing-ink focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20"
                  />
                  <span className="rounded bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                    {hoursPerDay}h
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleDay(slot.dayOfWeek)}
                    className="ml-1 text-xs font-medium text-red-500 hover:text-red-700"
                    title="Remove day"
                  >
                    &times;
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
