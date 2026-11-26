'use client';

import { AuthInput } from '@/features/auth/components/auth-input';
import { IconArrowLeft, IconArrowRight } from '@/components/shared/icons';

const EXPERIENCE_OPTIONS = ['0-1 yrs', '1-3 yrs', '3-5 yrs', '5-10 yrs', '10+ yrs'];

export interface ProfessionalData {
  specialization: string;
  yearsExperience: string;
  bio: string;
}

interface ProfessionalDetailsStepProps {
  data: ProfessionalData;
  onChange: (data: ProfessionalData) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function ProfessionalDetailsStep({ data, onChange, onBack, onContinue }: ProfessionalDetailsStepProps) {
  const canContinue = data.specialization.trim().length > 0 && data.yearsExperience.length > 0;

  return (
    <div>
      <h2 className="text-2xl font-bold text-landing-ink">Professional details</h2>
      <p className="mt-1.5 text-sm text-landing-ink-soft">Help families understand your expertise.</p>

      <div className="mt-6">
        <AuthInput
          label="Specialization *"
          placeholder="Home Health Aide"
          value={data.specialization}
          onChange={(e) => onChange({ ...data, specialization: e.target.value })}
        />

        <span className="mb-1.5 block text-sm font-medium text-landing-ink">Years of experience *</span>
        <div className="mb-4 flex flex-wrap gap-2">
          {EXPERIENCE_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChange({ ...data, yearsExperience: opt })}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${
                data.yearsExperience === opt ? 'border-landing-accent text-landing-accent' : 'border-landing-border bg-landing-bg-alt text-landing-ink-soft'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-landing-ink">
            Short bio <span className="font-normal text-landing-ink-soft">(optional)</span>
          </span>
          <textarea
            value={data.bio}
            onChange={(e) => onChange({ ...data, bio: e.target.value.slice(0, 300) })}
            maxLength={300}
            rows={3}
            placeholder="Briefly describe your experience, skills, and what makes you a great caregiver..."
            className="w-full rounded-xl bg-landing-bg-alt px-3.5 py-2.5 text-sm text-landing-ink placeholder:text-landing-ink-soft/60 focus:outline-none focus:ring-2 focus:ring-landing-accent/40"
          />
          <span className="mt-1 block text-[11px] text-landing-ink-soft">{data.bio.length}/300 characters</span>
        </label>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-landing-border pt-6">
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
