'use client';

import { useProfileQuery, WorkerProfile } from '@/features/profile/hooks/use-profile';

const STATUS_CONFIG: Record<WorkerProfile['verificationStatus'], { label: string; color: string }> = {
  PENDING: { label: 'Under review', color: 'bg-[--color-pending]/15 text-[--color-pending]' },
  VERIFIED: { label: 'Verified', color: 'bg-[--color-verified]/15 text-[--color-verified]' },
  REJECTED: { label: 'Action required', color: 'bg-red-100 text-red-600' },
  SUSPENDED: { label: 'Suspended', color: 'bg-red-100 text-red-600' },
};

export function VerificationStatusCard() {
  const { data: profile } = useProfileQuery();
  if (!profile) return null;

  const config = STATUS_CONFIG[profile.verificationStatus];

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-landing-ink">Verification status</span>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${config?.color}`}>{config?.label}</span>
      </div>
      {profile.verificationStatus === 'VERIFIED' && (
        <p className="mt-2 text-xs text-landing-ink-soft">Your profile is fully verified and visible in search results.</p>
      )}
      {profile.verificationStatus === 'REJECTED' && (
        <p className="mt-2 text-xs text-red-600">Your submission needs attention — check your verification page for details.</p>
      )}
    </div>
  );
}
