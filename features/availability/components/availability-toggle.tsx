'use client';

import { useProfileQuery } from '@/features/profile/hooks/use-profile';
import { useTogglePauseMutation } from '../hooks/use-availability';

export function AvailabilityToggle() {
  const { data: profile } = useProfileQuery();
  const isAvailable = profile?.isAvailable ?? true;
  const toggleMutation = useTogglePauseMutation();

  return (
    <div className="flex items-center justify-between rounded-2xl border border-landing-border bg-white p-5">
      <div>
        <p className="text-sm font-semibold text-landing-ink">Accepting new requests</p>
        <p className="mt-0.5 text-xs text-landing-ink-soft">
          {isAvailable ? 'You are visible in search and bookable by clients.' : 'You are paused — clients cannot find or book you.'}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={isAvailable}
        onClick={() => toggleMutation.mutate(!isAvailable)}
        disabled={toggleMutation.isPending}
        className={`h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors disabled:opacity-50 ${
          isAvailable ? 'bg-landing-accent' : 'bg-landing-border'
        }`}
      >
        <div className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${isAvailable ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
}
