'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { differenceInMinutes } from 'date-fns';

export function StartJobButton({ booking }: { booking: { id: string; scheduledStart: string } }) {
  const queryClient = useQueryClient();
  const minutesUntilStart = differenceInMinutes(new Date(booking.scheduledStart), new Date());

  const startMutation = useMutation({
    mutationFn: () => apiClient.patch(`/bookings/${booking.id}/start`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bookings'] }),
  });

  const handleStart = () => {
    if (minutesUntilStart > 30) {
      if (!confirm(`This booking starts in ${minutesUntilStart} minutes. Start early anyway?`)) return;
    }
    startMutation.mutate();
  };

  return (
    <button
      onClick={handleStart}
      disabled={startMutation.isPending}
      className="rounded-full bg-landing-accent px-3.5 py-1.5 text-xs font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
    >
      {startMutation.isPending ? 'Starting...' : 'Start job'}
    </button>
  );
}
