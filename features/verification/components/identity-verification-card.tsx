'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useProfileQuery } from '@/features/profile/hooks/use-profile';
import { IconShield } from '@/components/shared/icons';

interface PresignResponse {
  data: { uploadUrl: string; fileUrl: string };
}

export function IdentityVerificationCard() {
  const { data: profile } = useProfileQuery();
  const queryClient = useQueryClient();
  const [nin, setNin] = useState('');
  const [idFile, setIdFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const idDocUrl = await uploadViaPresignedUrl(idFile!);
      const selfieUrl = await uploadViaPresignedUrl(selfieFile!);
      return apiClient.post('/verification/identity', { nin, idDocUrl, selfieUrl });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile', 'me'] }),
  });

  async function uploadViaPresignedUrl(file: File): Promise<string> {
    const { data } = await apiClient.post<PresignResponse>('/users/me/avatar', {
      mimeType: file.type,
      fileSize: file.size,
    });
    await fetch(data.data.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
    return data.data.fileUrl;
  }

  if (profile?.verificationStatus === 'VERIFIED') return null;

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-5">
      <h2 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-landing-ink">
        <IconShield className="h-4 w-4 text-landing-accent" /> Identity verification
      </h2>
      <p className="mb-4 text-xs text-landing-ink-soft">Upload a valid government-issued ID and a NIN to get verified.</p>

      <input
        value={nin}
        onChange={(e) => setNin(e.target.value)}
        placeholder="NIN (optional)"
        className="mb-3 w-full rounded-xl bg-landing-bg-alt px-3.5 py-2.5 text-sm text-landing-ink placeholder:text-landing-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-landing-accent/40"
      />

      <label className="mb-3 block text-xs text-landing-ink-soft">
        Government-issued ID
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => setIdFile(e.target.files?.[0] ?? null)}
          className="mt-1 block w-full text-xs text-landing-ink-soft file:mr-3 file:rounded-full file:border-0 file:bg-landing-bg-alt file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-landing-ink"
        />
      </label>
      <label className="mb-4 block text-xs text-landing-ink-soft">
        Selfie
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setSelfieFile(e.target.files?.[0] ?? null)}
          className="mt-1 block w-full text-xs text-landing-ink-soft file:mr-3 file:rounded-full file:border-0 file:bg-landing-bg-alt file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-landing-ink"
        />
      </label>

      {submitMutation.isSuccess && <p className="mb-3 text-xs text-[--color-verified]">Submitted — under review.</p>}

      <button
        onClick={() => submitMutation.mutate()}
        disabled={!idFile || !selfieFile || submitMutation.isPending}
        className="w-full rounded-full bg-landing-accent py-2.5 text-sm font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
      >
        {submitMutation.isPending ? 'Submitting...' : 'Submit for verification'}
      </button>
    </div>
  );
}
