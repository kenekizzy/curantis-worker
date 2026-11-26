import { QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getErrorMessage } from './utils';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 300_000,
      retry: 2,
      refetchOnWindowFocus: true,
    },
    mutations: {
      onError: (error: unknown) => {
        toast.error(getErrorMessage(error));
      },
    },
  },
});
