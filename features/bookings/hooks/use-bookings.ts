import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';

export interface Booking {
  id: string;
  status: 'PENDING' | 'ACCEPTED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';
  category: { id: string; name: string };
  scheduledStart: string;
  scheduledEnd: string;
  durationHours: number;
  totalAmountKobo: unknown;
  workerAmountKobo?: unknown;
  careAddress: string;
  clientFirstName?: string;
  careRecipientName?: string;
}

export interface BookingDetail extends Booking {
  careRequirements: string | null;
  actualStart: string | null;
  actualEnd: string | null;
  hourlyRateKobo: unknown;
  platformFeeKobo: unknown;
  workerAmountKobo: unknown;
  escrowReleaseAt: string | null;
  cancelledBy: string | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingLog {
  id: string;
  eventType: string;
  actorId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export function useBookingsQuery(status?: string) {
  return useQuery({
    queryKey: ['bookings', status],
    queryFn: async () => {
      const params = status && status !== 'ALL' ? { status } : {};
      const res = await apiClient.get<any>('/bookings', { params });
      const payload = res.data?.data;

      if (Array.isArray(payload)) return payload as Booking[];
      if (payload && Array.isArray(payload.items)) return payload.items as Booking[];
      return [];
    },
  });
}

export function useBookingDetailQuery(id: string) {
  return useQuery({
    queryKey: ['bookings', 'detail', id],
    queryFn: async () => (await apiClient.get<{ data: BookingDetail }>(`/bookings/${id}`)).data.data,
    enabled: !!id,
  });
}

export function useBookingLogsQuery(id: string) {
  return useQuery({
    queryKey: ['bookings', 'detail', id, 'logs'],
    queryFn: async () => {
      try {
        const res = await apiClient.get<{ data: BookingLog[] }>(`/bookings/${id}/logs`);
        return res.data.data ?? [];
      } catch {
        return [];
      }
    },
    enabled: !!id,
  });
}

export function useAcceptBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, message }: { id: string; message?: string }) =>
      apiClient.patch(`/bookings/${id}/accept`, { message }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Booking request accepted!');
    },
    onError: () => toast.error('Failed to accept booking request.'),
  });
}

export function useDeclineBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      apiClient.patch(`/bookings/${id}/decline`, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Booking request declined.');
    },
    onError: () => toast.error('Failed to decline booking request.'),
  });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiClient.patch(`/bookings/${id}/cancel`, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Booking cancelled.');
    },
  });
}

export function useDisputeBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, description }: { id: string; description: string }) =>
      apiClient.post(`/bookings/${id}/dispute`, { description }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      toast.success('Dispute submitted — support team notified.');
    },
  });
}
