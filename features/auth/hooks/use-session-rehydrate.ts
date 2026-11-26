'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/stores/auth.store';
import { refreshSession } from '@/lib/api-client';

export function useSessionRehydrate() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const [isReady, setIsReady] = useState(!!accessToken);

  useEffect(() => {
    if (accessToken) {
      setIsReady(true);
      return;
    }
    refreshSession()
      .catch(() => useAuthStore.getState().clearAuth())
      .finally(() => setIsReady(true));
  }, [accessToken]);

  return isReady;
}
