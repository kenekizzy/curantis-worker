'use client';

import { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { AuthShell } from '@/features/auth/components/auth-shell';
import { IconArrowRight } from '@/components/shared/icons';

function VerifyOtpForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const identifier = searchParams.get('identifier') ?? '';
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const verify = async () => {
    setIsVerifying(true);
    setError('');
    try {
      await apiClient.post('/auth/otp/verify', { identifier, code });
      router.push('/onboarding');
    } catch {
      setError('Invalid or expired code');
    } finally {
      setIsVerifying(false);
    }
  };

  const resend = () => apiClient.post('/auth/otp/resend', { identifier });

  return (
    <AuthShell
      badge="Worker portal"
      title="Verify your account"
      subtitle={`We sent a 6-digit code to ${identifier}`}
      switchPrompt="Wrong details?"
      switchLabel="Start over"
      switchHref="/register"
    >
      <input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        maxLength={6}
        placeholder="000000"
        className="mb-3 w-full rounded-xl bg-landing-bg-alt px-3.5 py-3 text-center text-xl font-semibold tracking-[0.5em] text-landing-ink placeholder:text-landing-ink-soft/40 focus:outline-none focus:ring-2 focus:ring-landing-accent/40"
      />
      {error && <p className="mb-3 text-center text-[11px] text-red-500">{error}</p>}

      <button
        onClick={verify}
        disabled={code.length !== 6 || isVerifying}
        className="flex w-full items-center justify-center gap-1.5 rounded-full bg-landing-accent py-3 text-sm font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
      >
        {isVerifying ? 'Verifying...' : 'Verify'}
        {!isVerifying && <IconArrowRight className="h-4 w-4" />}
      </button>
      <button onClick={resend} className="mt-4 w-full text-center text-sm font-medium text-landing-accent hover:text-landing-accent-strong">
        Resend code
      </button>
    </AuthShell>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense>
      <VerifyOtpForm />
    </Suspense>
  );
}
