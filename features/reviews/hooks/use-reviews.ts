import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface WorkerReview {
  id: string;
  bookingId: string;
  rating: number;
  body: string | null;
  createdAt: string;
}

export interface RatingSummary {
  avgRating: number;
  reviewCount: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export function useReviewsQuery() {
  return useQuery({
    queryKey: ['reviews', 'me'],
    queryFn: async () => (await apiClient.get<{ data: WorkerReview[] }>('/users/me/reviews')).data.data,
  });
}

export function useRatingSummaryQuery() {
  return useQuery({
    queryKey: ['reviews', 'summary'],
    queryFn: async () => (await apiClient.get<{ data: RatingSummary }>('/users/me/reviews/summary')).data.data,
  });
}

export function useFlagReviewMutation() {
  return useMutation({
    mutationFn: (reviewId: string) => apiClient.post(`/reviews/${reviewId}/flag`),
  });
}
