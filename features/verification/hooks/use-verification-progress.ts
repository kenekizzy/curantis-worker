import { useProfileQuery } from '@/features/profile/hooks/use-profile';
import { useCredentialsQuery } from './use-credentials';
import { useIdentityStatusQuery } from './use-identity-status';

export type StepState = 'incomplete' | 'in_review' | 'done';

export interface VerificationStep {
  label: string;
  state: StepState;
  weight: number;
}

export interface VerificationProgress {
  percent: number;
  steps: VerificationStep[];
  isLoading: boolean;
}

// Derived from data already fetched elsewhere (profile + credentials + identity submission) rather
// than a single backend-owned percentage — there isn't one. Only a 'done' step counts toward the
// percent; 'in_review' just gives the user visibility that something is awaiting admin action.
export function useVerificationProgress(): VerificationProgress {
  const { data: profile, isLoading: profileLoading } = useProfileQuery();
  const isWorker = profile?.role === 'HW';
  const isStudent = profile?.role === 'HS';
  const { data: credentials, isLoading: credentialsLoading } = useCredentialsQuery({ enabled: isWorker });
  const { data: identity, isLoading: identityLoading } = useIdentityStatusQuery();

  if (!profile) {
    return { percent: 0, steps: [], isLoading: profileLoading };
  }

  const credentialState: StepState = (credentials ?? []).some((c) => c.status === 'VERIFIED')
    ? 'done'
    : (credentials ?? []).length > 0
      ? 'in_review'
      : 'incomplete';

  const identityState: StepState =
    identity?.status === 'VERIFIED' ? 'done' : identity?.status === 'PENDING' ? 'in_review' : 'incomplete';

  const steps: VerificationStep[] = [
    {
      label: 'Basic info',
      state: profile.fullName && profile.hourlyRate > 0 && profile.state && profile.lga ? 'done' : 'incomplete',
      weight: 20,
    },
    {
      label: 'Profile photo',
      state: profile.avatarUrl ? 'done' : 'incomplete',
      weight: 10,
    },
    {
      label: 'Bio & skills',
      state: profile.bio && profile.skills.length > 0 ? 'done' : 'incomplete',
      weight: 10,
    },
    {
      label: 'Identity verification',
      state: identityState,
      weight: 30,
    },
    isStudent
      ? {
          label: 'Student details',
          state: profile.institution && profile.gradYear && profile.fieldOfStudy ? 'done' : 'incomplete',
          weight: 30,
        }
      : {
          label: 'Credentials',
          state: credentialState,
          weight: 30,
        },
  ];

  const percent = steps.reduce((sum, step) => sum + (step.state === 'done' ? step.weight : 0), 0);

  return {
    percent,
    steps,
    isLoading: profileLoading || identityLoading || (isWorker && credentialsLoading),
  };
}
