'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth.store';
import { useAvailabilityStore, AvailabilitySlot } from '@/stores/availability.store';
import { useUpdateProfileMutation } from '@/features/profile/hooks/use-profile';
import { apiClient } from '@/lib/api-client';
import { OnboardingShell } from './onboarding-shell';
import { RoleStep } from './role-step';
import { PersonalInfoStep, PersonalInfoData } from './personal-info-step';
import { ProfessionalDetailsStep, ProfessionalData } from './professional-details-step';
import { AcademicDetailsStep, AcademicData } from './academic-details-step';
import { AvailabilityStep } from './availability-step';
import { ReviewStep } from './review-step';

const PRESET_SLOTS: Record<string, AvailabilitySlot[]> = {
  'Weekday mornings': [1, 2, 3, 4, 5].map((d) => ({ dayOfWeek: d, startTime: '08:00', endTime: '12:00' })),
  'Weekday afternoons': [1, 2, 3, 4, 5].map((d) => ({ dayOfWeek: d, startTime: '12:00', endTime: '18:00' })),
  'Weekday evenings': [1, 2, 3, 4, 5].map((d) => ({ dayOfWeek: d, startTime: '18:00', endTime: '22:00' })),
  Weekends: [0, 6].map((d) => ({ dayOfWeek: d, startTime: '08:00', endTime: '18:00' })),
  'Flexible / all days': [0, 1, 2, 3, 4, 5, 6].map((d) => ({ dayOfWeek: d, startTime: '08:00', endTime: '18:00' })),
};

function parseExperience(label: string): number | undefined {
  const match = label.match(/^(\d+)/);
  return match?.[1] ? Number(match[1]) : undefined;
}

export function OnboardingStepper() {
  const router = useRouter();
  const isStudent = useAuthStore((s) => s.isStudent);
  const user = useAuthStore((s) => s.user);
  const role: 'hw' | 'hs' = isStudent ? 'hs' : 'hw';

  const [stepIndex, setStepIndex] = useState(0);
  const [personalInfo, setPersonalInfo] = useState<PersonalInfoData>({ firstName: '', lastName: '', state: '', lga: '' });
  const [professional, setProfessional] = useState<ProfessionalData>({ specialization: '', yearsExperience: '', bio: '' });
  const [academic, setAcademic] = useState<AcademicData>({ institution: '', fieldOfStudy: '', gradYear: '' });
  const [availability, setAvailability] = useState<string[]>([]);
  const [agreed, setAgreed] = useState(false);

  const updateProfile = useUpdateProfileMutation();

  const steps = isStudent
    ? ['Choose role', 'Personal info', 'Academic details', 'Availability', 'Review']
    : ['Choose role', 'Personal info', 'Professional details', 'Availability', 'Review'];

  const goTo = (i: number) => setStepIndex(i);
  const next = () => setStepIndex((i) => i + 1);
  const back = () => setStepIndex((i) => Math.max(0, i - 1));

  const submitMutation = useMutation({
    mutationFn: async () => {
      await updateProfile.mutateAsync({
        fullName: `${personalInfo.firstName} ${personalInfo.lastName}`.trim(),
        workerType: role === 'hw' ? 'HW' : 'HS',
        state: personalInfo.state,
        lga: personalInfo.lga,
        ...(role === 'hw'
          ? {
              skills: professional.specialization ? [professional.specialization] : [],
              yearsExperience: parseExperience(professional.yearsExperience),
              bio: professional.bio || undefined,
            }
          : {
              institution: academic.institution,
              fieldOfStudy: academic.fieldOfStudy,
              gradYear: academic.gradYear ? Number(academic.gradYear) : undefined,
            }),
      });

      const slots = availability.flatMap((preset) => PRESET_SLOTS[preset] ?? []);
      if (slots.length > 0) {
        await apiClient.put('/availability', { slots });
        useAvailabilityStore.getState().setSlots(slots);
      }
    },
    onSuccess: () => router.push('/dashboard'),
  });

  return (
    <OnboardingShell steps={steps} currentStep={stepIndex}>
      {stepIndex === 0 && <RoleStep role={role} onContinue={next} />}

      {stepIndex === 1 && (
        <PersonalInfoStep
          role={role}
          email={user?.email ?? null}
          phone={user?.phone ?? null}
          data={personalInfo}
          onChange={setPersonalInfo}
          onBack={back}
          onContinue={next}
        />
      )}

      {stepIndex === 2 &&
        (isStudent ? (
          <AcademicDetailsStep data={academic} onChange={setAcademic} onBack={back} onContinue={next} />
        ) : (
          <ProfessionalDetailsStep data={professional} onChange={setProfessional} onBack={back} onContinue={next} />
        ))}

      {stepIndex === 3 && <AvailabilityStep selected={availability} onChange={setAvailability} onBack={back} onContinue={next} />}

      {stepIndex === 4 && (
        <ReviewStep
          role={role}
          personalInfo={personalInfo}
          email={user?.email ?? null}
          phone={user?.phone ?? null}
          professional={!isStudent ? professional : undefined}
          academic={isStudent ? academic : undefined}
          availability={availability}
          agreed={agreed}
          onAgreedChange={setAgreed}
          onEditStep={goTo}
          onBack={back}
          onSubmit={() => submitMutation.mutate()}
          isSubmitting={submitMutation.isPending}
        />
      )}
    </OnboardingShell>
  );
}
