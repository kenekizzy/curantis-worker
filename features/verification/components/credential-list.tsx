'use client';

import { useState } from 'react';
import { useCredentialsQuery, useSubmitCredentialMutation } from '../hooks/use-credentials';
import { CredentialCard } from './credential-card';

export function CredentialList() {
  const { data: credentials, isLoading } = useCredentialsQuery();
  const submitMutation = useSubmitCredentialMutation();
  const [title, setTitle] = useState('');
  const [issuingBody, setIssuingBody] = useState('');
  const [licenceNumber, setLicenceNumber] = useState('');
  const [expiresAt, setExpiresAt] = useState('');

  const addCredential = () => {
    submitMutation.mutate(
      { title, issuingBody, licenceNumber: licenceNumber || null, expiresAt: expiresAt || null },
      {
        onSuccess: () => {
          setTitle('');
          setIssuingBody('');
          setLicenceNumber('');
          setExpiresAt('');
        },
      },
    );
  };

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-5">
      <h2 className="mb-3 text-sm font-semibold text-landing-ink">Credentials</h2>

      {isLoading && <div className="h-24 animate-pulse rounded-xl bg-landing-bg-alt" />}

      <div className="space-y-2">
        {credentials?.map((credential) => (
          <CredentialCard key={credential.id} credential={credential} />
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-landing-border p-4">
        <p className="mb-2 text-xs font-medium text-landing-ink">Add a credential</p>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title (e.g. RN Licence)"
          className="mb-2 w-full rounded-xl bg-landing-bg-alt px-3.5 py-2.5 text-sm text-landing-ink placeholder:text-landing-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-landing-accent/40"
        />
        <input
          value={issuingBody}
          onChange={(e) => setIssuingBody(e.target.value)}
          placeholder="Issuing body (e.g. NMCN)"
          className="mb-2 w-full rounded-xl bg-landing-bg-alt px-3.5 py-2.5 text-sm text-landing-ink placeholder:text-landing-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-landing-accent/40"
        />
        <input
          value={licenceNumber}
          onChange={(e) => setLicenceNumber(e.target.value)}
          placeholder="Licence number (optional)"
          className="mb-2 w-full rounded-xl bg-landing-bg-alt px-3.5 py-2.5 text-sm text-landing-ink placeholder:text-landing-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-landing-accent/40"
        />
        <input
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
          type="date"
          className="mb-2 w-full rounded-xl bg-landing-bg-alt px-3.5 py-2.5 text-sm text-landing-ink focus:outline-none focus:ring-2 focus:ring-landing-accent/40"
        />
        <button
          onClick={addCredential}
          disabled={!title || !issuingBody || submitMutation.isPending}
          className="w-full rounded-full bg-landing-accent py-2.5 text-sm font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
        >
          {submitMutation.isPending ? 'Submitting...' : 'Add credential'}
        </button>
      </div>
    </div>
  );
}
