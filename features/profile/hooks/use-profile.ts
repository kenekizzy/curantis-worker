import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';

export interface WorkerProfile {
  id: string;
  fullName: string;
  bio: string | null;
  hourlyRate: number;
  email: string | null;
  phone: string | null;
  state: string;
  lga: string;
  languages: string[];
  skills: string[];
  avatarUrl: string | null;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
  yearsExperience: number | null;
  institution: string | null;
  fieldOfStudy: string | null;
  gradYear: number | null;
  isAvailable: boolean;
  role: 'HW' | 'HS';
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  emailVerified: boolean;
  phoneVerified: boolean;
}

// /users/me/profile actually returns the user row with the worker profile nested underneath,
// and the hourly rate as a stringified kobo BigInt — this shape flattens that response onto
// WorkerProfile (naira, not kobo) so every consumer of useProfileQuery can keep reading flat fields.
interface RawProfileResponse {
  id: string;
  email: string | null;
  phone: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  role: 'HW' | 'HS';
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  workerProfile: {
    fullName: string;
    avatarUrl: string | null;
    bio: string | null;
    yearsExperience: number | null;
    institution: string | null;
    gradYear: number | null;
    fieldOfStudy: string | null;
    hourlyRateKobo: string;
    state: string;
    lga: string;
    languages: string[];
    skills: string[];
    isAvailable: boolean;
    verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';
  };
}

function normalizeProfile(raw: RawProfileResponse): WorkerProfile {
  const wp = raw.workerProfile;
  return {
    id: raw.id,
    fullName: wp.fullName,
    bio: wp.bio,
    hourlyRate: Number(wp.hourlyRateKobo) / 100,
    email: raw.email,
    phone: raw.phone,
    state: wp.state,
    lga: wp.lga,
    languages: wp.languages,
    skills: wp.skills,
    avatarUrl: wp.avatarUrl,
    verificationStatus: wp.verificationStatus,
    yearsExperience: wp.yearsExperience,
    institution: wp.institution,
    fieldOfStudy: wp.fieldOfStudy,
    gradYear: wp.gradYear,
    isAvailable: wp.isAvailable,
    role: raw.role,
    status: raw.status,
    emailVerified: raw.emailVerified,
    phoneVerified: raw.phoneVerified,
  };
}

export interface UpdateWorkerProfilePayload {
  fullName?: string;
  bio?: string;
  workerType?: 'HW' | 'HS';
  hourlyRate?: number;
  state?: string;
  lga?: string;
  yearsExperience?: number;
  languages?: string[];
  skills?: string[];
  institution?: string;
  gradYear?: number;
  fieldOfStudy?: string;
  // Not part of CreateWorkerProfileDto — set via the separate avatar upload flow (avatar-upload.tsx).
  avatarUrl?: string;
}

export function useProfileQuery() {
  return useQuery({
    queryKey: ['profile', 'me'],
    queryFn: async () => normalizeProfile((await apiClient.get<{ data: RawProfileResponse }>('/users/me/profile')).data.data),
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateWorkerProfilePayload) => apiClient.patch('/users/me/profile', dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', 'me'] });
      toast.success('Profile updated');
    },
  });
}
