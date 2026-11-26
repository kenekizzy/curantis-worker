'use client';

import { Credential, useDeleteCredentialMutation } from '../hooks/use-credentials';
import { differenceInDays } from 'date-fns';

const STATUS_COLOR: Record<Credential['status'], string> = {
  PENDING: 'bg-[--color-pending]/15 text-[--color-pending]',
  VERIFIED: 'bg-[--color-verified]/15 text-[--color-verified]',
  REJECTED: 'bg-red-100 text-red-600',
  EXPIRED: 'bg-red-100 text-red-600',
};

export function CredentialCard({ credential }: { credential: Credential }) {
  const deleteMutation = useDeleteCredentialMutation();
  const daysToExpiry = credential.expiresAt ? differenceInDays(new Date(credential.expiresAt), new Date()) : null;

  return (
    <div className="rounded-xl border border-landing-border p-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-landing-ink">{credential.title}</p>
          <p className="text-xs text-landing-ink-soft">{credential.issuingBody}</p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${STATUS_COLOR[credential.status]}`}>{credential.status}</span>
      </div>

      {daysToExpiry !== null && daysToExpiry <= 60 && daysToExpiry > 0 && (
        <p className="mt-1.5 text-xs text-[--color-pending]">Expires in {daysToExpiry} days — renew soon</p>
      )}

      {credential.status === 'PENDING' && (
        <button onClick={() => deleteMutation.mutate(credential.id)} className="mt-1.5 text-xs text-red-600 hover:text-red-700">
          Remove
        </button>
      )}
    </div>
  );
}
