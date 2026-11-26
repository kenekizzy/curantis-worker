'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient, fetchCurrentUser } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth.store';
import { AuthShell } from '@/features/auth/components/auth-shell';

interface SessionResponseData {
  accessToken: string;
}

export default function GoogleCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const hydrateSession = async () => {
      try {
        const session = await apiClient.get<{ data: SessionResponseData }>('/auth/session', { withCredentials: true });
        const { accessToken } = session.data.data;
        const user = await fetchCurrentUser(accessToken);
        if (cancelled) return;
        useAuthStore.getState().setCredentials(user, accessToken);
        router.push('/dashboard');
      } catch {
        if (!cancelled) setError(true);
      }
    };

    hydrateSession();
    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <AuthShell
      badge="Worker portal"
      title={error ? 'Sign-in failed' : 'Signing you in...'}
      subtitle={error ? "We couldn't complete your Google sign-in. Please try again." : 'Hang tight while we finish connecting your Google account.'}
      switchPrompt="Wrong account?"
      switchLabel="Back to sign in"
      switchHref="/login"
    >
      {error && (
        <a
          href="/login"
          className="flex w-full items-center justify-center rounded-full bg-landing-accent py-3 text-sm font-medium text-white hover:bg-landing-accent-strong"
        >
          Back to sign in
        </a>
      )}
    </AuthShell>
  );
}
