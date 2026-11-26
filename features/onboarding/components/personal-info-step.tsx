'use client';

import { AuthInput } from '@/features/auth/components/auth-input';
import { IconArrowLeft, IconArrowRight, IconBriefcase, IconGraduationCap } from '@/components/shared/icons';
import { NG_STATES } from '@/lib/constants';

export interface PersonalInfoData {
  firstName: string;
  lastName: string;
  state: string;
  lga: string;
}

interface PersonalInfoStepProps {
  role: 'hw' | 'hs';
  email: string | null;
  phone: string | null;
  data: PersonalInfoData;
  onChange: (data: PersonalInfoData) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function PersonalInfoStep({ role, email, phone, data, onChange, onBack, onContinue }: PersonalInfoStepProps) {
  const RoleIcon = role === 'hw' ? IconBriefcase : IconGraduationCap;
  const canContinue = data.firstName.trim().length > 0 && data.lastName.trim().length > 0 && data.state.trim().length > 0;

  return (
    <div>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-landing-accent/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-landing-accent">
        <RoleIcon className="h-3.5 w-3.5" /> {role === 'hw' ? 'Healthcare Worker' : 'Healthcare Student'}
      </span>
      <h2 className="mt-4 text-2xl font-bold text-landing-ink">Personal information</h2>
      <p className="mt-1.5 text-sm text-landing-ink-soft">This helps families find and trust you.</p>

      <div className="mt-6 grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <AuthInput label="First name *" placeholder="e.g. Adaeze" value={data.firstName} onChange={(e) => onChange({ ...data, firstName: e.target.value })} />
        <AuthInput label="Last name *" placeholder="e.g. Okonkwo" value={data.lastName} onChange={(e) => onChange({ ...data, lastName: e.target.value })} />
        <AuthInput label="Email address *" placeholder="you@example.com" value={email ?? ''} readOnly disabled />
        <AuthInput label="Phone number *" placeholder="+234 800 000 0000" value={phone ?? ''} readOnly disabled />
        <label className="mb-4 block">
          <span className="mb-1.5 block text-sm font-medium text-landing-ink">State *</span>
          <select
            value={data.state}
            onChange={(e) => onChange({ ...data, state: e.target.value })}
            className="w-full rounded-xl bg-landing-bg-alt px-3.5 py-2.5 text-sm text-landing-ink focus:outline-none focus:ring-2 focus:ring-landing-accent/40"
          >
            <option value="">Select state</option>
            {NG_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <AuthInput label="City / LGA" placeholder="e.g. Ikeja" value={data.lga} onChange={(e) => onChange({ ...data, lga: e.target.value })} />
      </div>

      <div className="flex items-center justify-between border-t border-landing-border pt-6">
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
