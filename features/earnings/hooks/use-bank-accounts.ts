import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface BankAccount {
  id: string;
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  isDefault: boolean;
}

export interface ResolvedAccount {
  account_name: string;
  account_number: string;
}

export function useBankAccountsQuery() {
  return useQuery({
    queryKey: ['bank-accounts'],
    queryFn: async () => (await apiClient.get<{ data: BankAccount[] }>('/workers/me/bank-accounts')).data.data,
  });
}

export function useResolveAccountQuery(accountNumber: string, bankCode: string) {
  return useQuery({
    queryKey: ['resolve-account', accountNumber, bankCode],
    queryFn: async () =>
      (
        await apiClient.get<{ data: ResolvedAccount }>('/workers/me/bank-accounts/resolve', {
          params: { accountNumber, bankCode },
        })
      ).data.data,
    enabled: accountNumber.length === 10 && !!bankCode,
    staleTime: Infinity, // a resolved account number/bank pairing never changes
  });
}

export function useAddBankAccountMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: { accountNumber: string; bankCode: string }) => apiClient.post('/workers/me/bank-accounts', dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bank-accounts'] }),
  });
}
