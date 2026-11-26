'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { useUpdateProfileMutation } from '../hooks/use-profile';
import { IconUser } from '@/components/shared/icons';

interface PresignResponse {
  data: { uploadUrl: string; fileUrl: string };
}

export function AvatarUpload({ currentUrl }: { currentUrl: string | null }) {
  const [preview, setPreview] = useState<string | null>(currentUrl);
  const updateProfile = useUpdateProfileMutation();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const { data } = await apiClient.post<PresignResponse>('/users/me/avatar', {
        mimeType: file.type,
        fileSize: file.size,
      });
      await fetch(data.data.uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      return data.data.fileUrl;
    },
    onSuccess: (fileUrl) => {
      setPreview(fileUrl);
      updateProfile.mutate({ avatarUrl: fileUrl });
    },
  });

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadMutation.mutate(file);
  };

  return (
    <div className="flex items-center gap-5 border-b border-landing-border/60 pb-6">
      <div className="relative group">
        <div
          className="h-20 w-20 rounded-2xl border-2 border-landing-accent/30 bg-landing-bg-alt bg-cover bg-center shadow-sm overflow-hidden transition-all group-hover:border-landing-accent"
          style={preview ? { backgroundImage: `url(${preview})` } : undefined}
        >
          {!preview && (
            <div className="flex h-full w-full items-center justify-center bg-landing-accent/10 text-landing-accent">
              <IconUser className="h-9 w-9" />
            </div>
          )}
        </div>

        <label className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-landing-accent text-white shadow-md hover:scale-105 transition-all">
          <span className="text-xs font-bold">📷</span>
          <input
            type="file"
            accept="image/*"
            onChange={onFileChange}
            className="hidden"
            disabled={uploadMutation.isPending}
          />
        </label>
      </div>

      <div>
        <h4 className="text-sm font-bold text-landing-ink">Profile Picture</h4>
        <p className="mt-0.5 text-xs text-landing-ink-soft">
          PNG, JPG or WEBP (Max 5MB). High quality headshots build trust with prospective clients.
        </p>
        <label className="mt-2 inline-block cursor-pointer text-xs font-bold text-landing-accent hover:underline">
          {uploadMutation.isPending ? 'Uploading photo...' : 'Click here to upload new photo'}
          <input
            type="file"
            accept="image/*"
            onChange={onFileChange}
            className="hidden"
            disabled={uploadMutation.isPending}
          />
        </label>
      </div>
    </div>
  );
}
