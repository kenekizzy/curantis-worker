import { useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface JobRequest {
  id: string;
  category: { id: string; name: string; isRestricted: boolean };
  scheduledStart: string;
  durationHours: number;
  totalAmountKobo: unknown;
  workerAmountKobo?: unknown;
  careAddress: string;
  clientFirstName?: string;
  careRecipientName?: string;
  createdAt: string;
}

export interface JobFeedPage {
  data: JobRequest[];
  items: JobRequest[];
  nextCursor?: string;
  meta?: { next_cursor?: string; nextCursor?: string };
}

export function useJobFeed() {
  return useInfiniteQuery({
    queryKey: ['jobs', 'pending'],
    queryFn: async ({ pageParam }): Promise<JobFeedPage> => {
      const res = await apiClient.get<any>('/bookings', {
        params: { status: 'PENDING', cursor: pageParam },
      });
      const payload = res.data?.data;

      const items: JobRequest[] = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.items)
        ? payload.items
        : Array.isArray(payload?.data)
        ? payload.data
        : [];

      const nextCursor = payload?.meta?.nextCursor ?? payload?.meta?.next_cursor;
      return {
        data: items,
        items,
        nextCursor,
        meta: { next_cursor: nextCursor, nextCursor },
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? lastPage.meta?.next_cursor,
    initialPageParam: undefined as string | undefined,
    refetchInterval: 30_000,
  });
}
