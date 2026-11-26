'use client';

import { useAvailabilityStore } from '@/stores/availability.store';
import { useSaveScheduleMutation } from '../hooks/use-availability';

export function UnsavedChangesBar() {
  const hasChanges = useAvailabilityStore((s) => s.hasChanges);
  const discardDraft = useAvailabilityStore((s) => s.discardDraft);
  const saveMutation = useSaveScheduleMutation();

  if (!hasChanges) return null;

  return (
    <div className="sticky bottom-4 flex items-center justify-between rounded-2xl border border-[--color-pending]/30 bg-white p-4 shadow-lg shadow-landing-ink/10">
      <span className="text-sm text-[--color-pending]">You have unsaved schedule changes</span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={discardDraft}
          className="rounded-full border border-landing-border px-4 py-2 text-xs font-medium text-landing-ink hover:bg-landing-bg-alt"
        >
          Discard
        </button>
        <button
          type="button"
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          className="rounded-full bg-landing-accent px-4 py-2 text-xs font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
        >
          {saveMutation.isPending ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </div>
  );
}
