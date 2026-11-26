'use client';

import { AuthInput } from '@/features/auth/components/auth-input';
import { IconBook, IconArrowLeft, IconArrowRight } from '@/components/shared/icons';

export interface AcademicData {
  institution: string;
  fieldOfStudy: string;
  gradYear: string;
}

interface AcademicDetailsStepProps {
  data: AcademicData;
  onChange: (data: AcademicData) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function AcademicDetailsStep({ data, onChange, onBack, onContinue }: AcademicDetailsStepProps) {
  const canContinue = data.institution.trim().length > 0 && data.fieldOfStudy.trim().length > 0 && data.gradYear.trim().length > 0;

  return (
    <div>
      <h2 className="text-2xl font-bold text-landing-ink">Academic details</h2>
      <p className="mt-1.5 text-sm text-landing-ink-soft">Help families understand your background.</p>

      <div className="mt-6">
        <AuthInput
          label="Institution *"
          icon={<IconBook className="h-4.5 w-4.5" />}
          placeholder="University of Lagos"
          value={data.institution}
          onChange={(e) => onChange({ ...data, institution: e.target.value })}
        />
        <AuthInput
          label="Programme *"
          icon={<IconBook className="h-4.5 w-4.5" />}
          placeholder="Medicine & Surgery"
          value={data.fieldOfStudy}
          onChange={(e) => onChange({ ...data, fieldOfStudy: e.target.value })}
        />
        <AuthInput
          label="Expected graduation year *"
          type="number"
          placeholder="2027"
          value={data.gradYear}
          onChange={(e) => onChange({ ...data, gradYear: e.target.value })}
        />
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-landing-border pt-6">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium text-landing-ink-soft hover:text-landing-ink">
          <IconArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          onClick={onContinue}
          disabled={!canContinue}
          className="flex items-center gap-1.5 rounded-full bg-landing-accent px-6 py-2.5 text-sm font-medium text-white hover:bg-landing-accent-strong disabled:opacity-40"
        >
          Continue <IconArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
