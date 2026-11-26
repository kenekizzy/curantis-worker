'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useProfileQuery } from '@/features/profile/hooks/use-profile';
import { IconGraduationCap } from '@/components/shared/icons';

interface PresignResponse {
  data: { uploadUrl: string; fileUrl: string };
}

export function StudentVerificationCard() {
  const { data: profile } = useProfileQuery();
  const queryClient = useQueryClient();
  const [studentId, setStudentId] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post<PresignResponse>('/users/me/avatar', {
        mimeType: file!.type,
        fileSize: file!.size,
      });
      await fetch(data.data.uploadUrl, { method: 'PUT', body: file!, headers: { 'Content-Type': file!.type } });
      return apiClient.post('/verification/student', { studentId, enrolmentLetterUrl: data.data.fileUrl });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile', 'me'] }),
  });

  if (profile?.verificationStatus === 'VERIFIED') return null;

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-5">
      <h2 className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-landing-ink">
        <IconGraduationCap className="h-4 w-4 text-hs-600" /> Student verification
      </h2>
      <p className="mb-4 text-xs text-landing-ink-soft">Upload your student ID and enrolment letter.</p>

      <input
        value={studentId}
        onChange={(e) => setStudentId(e.target.value)}
        placeholder="Student ID number"
        className="mb-3 w-full rounded-xl bg-landing-bg-alt px-3.5 py-2.5 text-sm text-landing-ink placeholder:text-landing-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-landing-accent/40"
      />
      <label className="mb-4 block text-xs text-landing-ink-soft">
        Enrolment letter
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="mt-1 block w-full text-xs text-landing-ink-soft file:mr-3 file:rounded-full file:border-0 file:bg-landing-bg-alt file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-landing-ink"
        />
      </label>

      {submitMutation.isSuccess && <p className="mb-3 text-xs text-[--color-verified]">Submitted — under review.</p>}

      <button
        onClick={() => submitMutation.mutate()}
        disabled={!studentId || !file || submitMutation.isPending}
        className="w-full rounded-full bg-hs-600 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
      >
        {submitMutation.isPending ? 'Submitting...' : 'Submit for verification'}
      </button>
    </div>
  );
}
