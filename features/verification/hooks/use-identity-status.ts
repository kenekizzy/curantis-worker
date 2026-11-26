import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface IdentityVerification {
  id: string;
  nin: string | null;
  idDocUrl: string;
  selfieUrl: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
  adminNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

// GET /verification/identity/status returns the latest Verification row for the user (or null if
// they've never submitted) — distinct from WorkerProfile.verificationStatus, which only tells you
// the outcome, not whether a submission exists at all.
export function useIdentityStatusQuery() {
  return useQuery({
    queryKey: ['verification', 'identity', 'status'],
    queryFn: async () => (await apiClient.get<{ data: IdentityVerification | null }>('/verification/identity/status')).data.data,
  });
}
