import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useAvailabilityStore, AvailabilitySlot, AvailabilityBlock } from '@/stores/availability.store';
import { WorkerProfile } from '@/features/profile/hooks/use-profile';
import { useEffect } from 'react';

interface AvailabilityResponse {
  slots: AvailabilitySlot[];
  blocks: AvailabilityBlock[];
}

export function useAvailabilityQuery() {
  const setSlots = useAvailabilityStore((s) => s.setSlots);
  const setBlocks = useAvailabilityStore((s) => s.setBlocks);

  const query = useQuery({
    queryKey: ['availability'],
    queryFn: async () => (await apiClient.get<{ data: AvailabilityResponse }>('/availability')).data.data,
  });

  useEffect(() => {
    if (query.data) {
      setSlots(query.data.slots);
      setBlocks(query.data.blocks);
    }
  }, [query.data, setSlots, setBlocks]);

  return query;
}

export function useSaveScheduleMutation() {
  const queryClient = useQueryClient();
  const draftSlots = useAvailabilityStore((s) => s.draftSlots);
  const setSlots = useAvailabilityStore((s) => s.setSlots);

  return useMutation({
    mutationFn: () => apiClient.put('/availability', { slots: draftSlots }),
    onSuccess: () => {
      setSlots(draftSlots);
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}

export function useAddBlockMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: { startDate: string; endDate: string; reason?: string }) =>
      apiClient.post('/availability/blocks', dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['availability'] }),
  });
}

export function useDeleteBlockMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (blockId: string) => apiClient.delete(`/availability/blocks/${blockId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['availability'] }),
  });
}

// isAvailable lives on WorkerProfile, so this optimistically patches the profile query cache
// (['profile', 'me']) rather than anything in useAvailabilityStore — see stores/availability.store.ts.
export function useTogglePauseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (isAvailable: boolean) => apiClient.patch('/availability/pause', { isAvailable }),
    onMutate: async (isAvailable) => {
      await queryClient.cancelQueries({ queryKey: ['profile', 'me'] });
      const previous = queryClient.getQueryData<WorkerProfile>(['profile', 'me']);
      if (previous) queryClient.setQueryData<WorkerProfile>(['profile', 'me'], { ...previous, isAvailable });
      return { previous };
    },
    onError: (_err, _isAvailable, context) => {
      if (context?.previous) queryClient.setQueryData(['profile', 'me'], context.previous);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile', 'me'] }),
  });
}
