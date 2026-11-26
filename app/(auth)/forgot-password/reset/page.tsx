'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AuthShell } from '@/features/auth/components/auth-shell';
import { ResetPasswordForm } from '@/features/auth/components/reset-password-form';

function ResetPasswordShell() {
  const searchParams = useSearchParams();
  const identifier = searchParams.get('identifier') ?? '';

  return (
    <AuthShell
      badge="Worker portal"
      title="Reset your password"
      subtitle={`Enter the 6-digit code sent to ${identifier} and choose a new password.`}
      switchPrompt="Wrong details?"
      switchLabel="Start over"
      switchHref="/forgot-password"
    >
      <ResetPasswordForm identifier={identifier} />
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordShell />
    </Suspense>
  );
}
