'use client';

import { SelectedAvailabilitySummary } from '@/features/availability/components/selected-availability-summary';
import { WeeklyScheduleEditor } from '@/features/availability/components/weekly-schedule-editor';
import { DateBlockPicker } from '@/features/availability/components/date-block-picker';
import { ExamPeriodBlock } from '@/features/availability/components/exam-period-block';
import { AvailabilityToggle } from '@/features/availability/components/availability-toggle';
import { UnsavedChangesBar } from '@/features/availability/components/unsaved-changes-bar';
import { useAvailabilityQuery } from '@/features/availability/hooks/use-availability';

export default function AvailabilityPage() {
  const { isLoading } = useAvailabilityQuery();

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-landing-ink">Schedule & Availability</h1>
        <p className="mt-1 text-sm text-landing-ink-soft">
          Configure your active working shifts, set recurring weekly availability, and block off upcoming time-off.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="h-44 animate-pulse rounded-2xl border border-landing-border bg-white" />
          <div className="h-20 animate-pulse rounded-2xl border border-landing-border bg-white" />
          <div className="h-64 animate-pulse rounded-2xl border border-landing-border bg-white" />
          <div className="h-48 animate-pulse rounded-2xl border border-landing-border bg-white" />
        </div>
      ) : (
        <div className="space-y-6">
          <SelectedAvailabilitySummary />
          <AvailabilityToggle />
          <WeeklyScheduleEditor />
          <ExamPeriodBlock />
          <DateBlockPicker />
          <UnsavedChangesBar />
        </div>
      )}
    </div>
  );
}
