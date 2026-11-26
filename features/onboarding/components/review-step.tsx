'use client';

import { IconClipboard, IconBriefcase, IconGraduationCap, IconArrowLeft, IconRocket } from '@/components/shared/icons';
import type { PersonalInfoData } from './personal-info-step';
import type { ProfessionalData } from './professional-details-step';
import type { AcademicData } from './academic-details-step';

interface ReviewStepProps {
  role: 'hw' | 'hs';
  personalInfo: PersonalInfoData;
  email: string | null;
  phone: string | null;
  professional?: ProfessionalData;
  academic?: AcademicData;
  availability: string[];
  agreed: boolean;
  onAgreedChange: (v: boolean) => void;
  onEditStep: (index: number) => void;
  onBack: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export function ReviewStep({
  role,
  personalInfo,
  email,
  phone,
  professional,
  academic,
  availability,
  agreed,
  onAgreedChange,
  onEditStep,
  onBack,
  onSubmit,
  isSubmitting,
}: ReviewStepProps) {
  const RoleIcon = role === 'hw' ? IconBriefcase : IconGraduationCap;

  return (
    <div>
      <IconClipboard className="h-7 w-7 text-landing-accent" />
      <h2 className="mt-3 text-2xl font-bold text-landing-ink">Review your profile</h2>
      <p className="mt-1.5 text-sm text-landing-ink-soft">Everything look good? You can always edit later.</p>

      <div className="mt-6 space-y-3">
        <div className="rounded-2xl bg-landing-bg-alt p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wide text-landing-ink-soft">Role</span>
            <button onClick={() => onEditStep(0)} className="text-xs font-medium text-landing-accent">
              Edit
            </button>
          </div>
          <p className="mt-2 flex items-center gap-2 text-sm font-medium text-landing-ink">
            <RoleIcon className="h-4 w-4 text-landing-accent" /> {role === 'hw' ? 'Healthcare Worker' : 'Healthcare Student'}
          </p>
        </div>

        <div className="rounded-2xl bg-landing-bg-alt p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wide text-landing-ink-soft">Personal info</span>
            <button onClick={() => onEditStep(1)} className="text-xs font-medium text-landing-accent">
              Edit
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-y-2 text-sm">
            <div>
              <p className="text-xs text-landing-ink-soft">Name</p>
              <p className="font-medium text-landing-ink">
                {personalInfo.firstName} {personalInfo.lastName}
              </p>
            </div>
            <div>
              <p className="text-xs text-landing-ink-soft">Email</p>
              <p className="font-medium text-landing-ink">{email}</p>
            </div>
            <div>
              <p className="text-xs text-landing-ink-soft">Phone</p>
              <p className="font-medium text-landing-ink">{phone}</p>
            </div>
            <div>
              <p className="text-xs text-landing-ink-soft">Location</p>
              <p className="font-medium text-landing-ink">
                {personalInfo.lga ? `${personalInfo.lga}, ` : ''}
                {personalInfo.state}
              </p>
            </div>
          </div>
        </div>

        {professional && (
          <div className="rounded-2xl bg-landing-bg-alt p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wide text-landing-ink-soft">Professional details</span>
              <button onClick={() => onEditStep(2)} className="text-xs font-medium text-landing-accent">
                Edit
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-y-2 text-sm">
              <div>
                <p className="text-xs text-landing-ink-soft">Specialization</p>
                <p className="font-medium text-landing-ink">{professional.specialization}</p>
              </div>
              <div>
                <p className="text-xs text-landing-ink-soft">Experience</p>
                <p className="font-medium text-landing-ink">{professional.yearsExperience}</p>
              </div>
            </div>
          </div>
        )}

        {academic && (
          <div className="rounded-2xl bg-landing-bg-alt p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wide text-landing-ink-soft">Academic details</span>
              <button onClick={() => onEditStep(2)} className="text-xs font-medium text-landing-accent">
                Edit
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-y-2 text-sm">
              <div>
                <p className="text-xs text-landing-ink-soft">Institution</p>
                <p className="font-medium text-landing-ink">{academic.institution}</p>
              </div>
              <div>
                <p className="text-xs text-landing-ink-soft">Programme</p>
                <p className="font-medium text-landing-ink">{academic.fieldOfStudy}</p>
              </div>
              <div>
                <p className="text-xs text-landing-ink-soft">Graduation year</p>
                <p className="font-medium text-landing-ink">{academic.gradYear}</p>
              </div>
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-landing-bg-alt p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wide text-landing-ink-soft">Availability</span>
            <button onClick={() => onEditStep(3)} className="text-xs font-medium text-landing-accent">
              Edit
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {availability.map((a) => (
              <span key={a} className="rounded-full border border-landing-accent/30 px-2.5 py-1 text-xs font-medium text-landing-accent">
                {a}
              </span>
            ))}
          </div>
        </div>
      </div>

      <label className="mt-5 flex items-start gap-2.5 text-sm text-landing-ink-soft">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => onAgreedChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-landing-border accent-[--color-landing-accent]"
        />
        I agree to the <span className="text-landing-accent">Terms of Service</span> and <span className="text-landing-accent">Privacy Policy</span>. I
        confirm that all information provided is accurate.
      </label>

      <div className="mt-6 flex items-center justify-between border-t border-landing-border pt-6">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium text-landing-ink-soft hover:text-landing-ink">
          <IconArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          onClick={onSubmit}
          disabled={!agreed || isSubmitting}
          className="flex items-center gap-1.5 rounded-full bg-landing-accent px-6 py-2.5 text-sm font-medium text-white hover:bg-landing-accent-strong disabled:opacity-40"
        >
          <IconRocket className="h-4 w-4" /> {isSubmitting ? 'Setting up...' : 'Complete profile setup'}
        </button>
      </div>
    </div>
  );
}
