'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useState } from 'react';

export function CompleteJobButton({ bookingId }: { bookingId: string }) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);

  const completeMutation = useMutation({
    mutationFn: () => apiClient.patch(`/bookings/${bookingId}/complete`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => completeMutation.mutate()}
          disabled={completeMutation.isPending}
          className="rounded-full bg-landing-accent px-3.5 py-1.5 text-xs font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
        >
          {completeMutation.isPending ? 'Completing...' : 'Confirm complete'}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="rounded-full border border-landing-border px-3.5 py-1.5 text-xs font-medium text-landing-ink hover:bg-landing-bg-alt"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      disabled={completeMutation.isPending}
      className="rounded-full bg-landing-accent px-3.5 py-1.5 text-xs font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
    >
      Complete job
    </button>
  );
}
