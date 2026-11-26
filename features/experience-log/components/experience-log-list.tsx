'use client';

import { useAuthStore } from '@/stores/auth.store';
import { useExperienceLogQuery } from '../hooks/use-experience-log';

export function ExperienceLogList() {
  const isStudent = useAuthStore((s) => s.isStudent);
  const { data: entries, isLoading } = useExperienceLogQuery();

  if (!isStudent) return null;
  if (isLoading) return <div className="h-32 animate-pulse rounded-[--radius-card] bg-[--color-background-tertiary]" />;

  return (
    <div className="rounded-[--radius-card] border border-[--color-hs-600] bg-[--color-hs-100] p-4">
      <p className="mb-1 text-xs font-medium text-[--color-hs-900]">Experience log</p>
      <p className="mb-3 text-[11px] text-[--color-hs-900]">
        Your completed bookings build a track record you can reference when registering as a Healthcare Worker.
      </p>

      {!entries?.length ? (
        <p className="text-[11px] text-[--color-hs-900]">No completed bookings yet</p>
      ) : (
        <div className="space-y-1.5">
          {entries.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between rounded-md bg-white/40 px-2.5 py-1.5 text-[11px] text-[--color-hs-900]">
              <span>{entry.categoryName}</span>
              <span>
                {entry.durationHours}hrs · {entry.monthYear}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
