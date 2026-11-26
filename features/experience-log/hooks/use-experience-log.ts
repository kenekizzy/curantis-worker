import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface ExperienceEntry {
  id: string;
  categoryName: string;
  durationHours: number;
  monthYear: string; // "June 2026" — never a specific date, never client info
}

export function useExperienceLogQuery() {
  return useQuery({
    queryKey: ['experience-log'],
    queryFn: async () => (await apiClient.get<{ data: ExperienceEntry[] }>('/users/me/experience-log')).data.data,
  });
}
