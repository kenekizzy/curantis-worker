import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface EarningsSummary {
  totalKobo?: string | number;
  totalEarnedKobo?: string | number;
  pendingEscrowKobo?: string | number;
  availableKobo?: string | number;
  thisMonthKobo?: string | number;
  monthlyTrend?: { month: string; amountKobo: string | number }[];
}

export interface Transaction {
  id: string;
  bookingId: string;
  categoryName: string;
  grossKobo: string | number;
  netKobo: string | number;
  status: string;
  date: string;
}

export function useEarningsQuery() {
  return useQuery({
    queryKey: ['earnings'],
    queryFn: async () => {
      const res = await apiClient.get<{ data: EarningsSummary }>('/workers/me/earnings');
      return res.data.data;
    },
  });
}

export function useTransactionsQuery() {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      try {
        const res = await apiClient.get<{ data: Transaction[] }>('/workers/me/earnings/transactions');
        return res.data.data ?? [];
      } catch {
        return [];
      }
    },
  });
}
