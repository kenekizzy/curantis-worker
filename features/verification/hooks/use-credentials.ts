import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface Credential {
  id: string;
  title: string;
  issuingBody: string;
  licenceNumber: string | null;
  expiresAt: string | null;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';
}

export function useCredentialsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ['credentials'],
    queryFn: async () => (await apiClient.get<{ data: Credential[] }>('/verification/credentials')).data.data,
    enabled: options?.enabled ?? true,
  });
}

export function useSubmitCredentialMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: Omit<Credential, 'id' | 'status'>) => apiClient.post('/verification/credentials', dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credentials'] }),
  });
}

export function useDeleteCredentialMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/verification/credentials/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['credentials'] }),
  });
}
