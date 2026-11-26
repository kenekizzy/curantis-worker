'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useProfileQuery, useUpdateProfileMutation } from '../hooks/use-profile';
import { useNgStatesQuery, useNgLgasQuery } from '../hooks/use-ng-locations';
import { useAuthStore } from '@/stores/auth.store';
import { AuthInput } from '@/features/auth/components/auth-input';
import { AvatarUpload } from './avatar-upload';
import { TagInput } from './tag-input';
import {
  IconUser,
  IconWallet,
  IconBriefcase,
  IconBook,
  IconCalendar,
  IconGraduationCap,
  IconArrowRight,
  IconMapPin,
} from '@/components/shared/icons';

const baseSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  bio: z.string().max(500, 'Bio must be 500 characters or fewer').optional(),
  hourlyRate: z.coerce.number().min(500, 'Minimum rate is ₦500/hr'),
  state: z.string().min(1, 'Select your state'),
  lga: z.string().min(1, 'Select your LGA'),
  yearsExperience: z.coerce.number().min(0).optional(),
  languages: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
  institution: z.string().optional(),
  gradYear: z.coerce.number().optional(),
  fieldOfStudy: z.string().optional(),
});

type FormInput = z.input<typeof baseSchema>;
type FormOutput = z.output<typeof baseSchema>;

function buildSchema(isStudent: boolean) {
  return baseSchema.refine((data) => !isStudent || (data.institution && data.gradYear && data.fieldOfStudy), {
    message: 'Students must provide institution, graduation year, and field of study',
    path: ['institution'],
  });
}

export function ProfileForm() {
  const { data: profile, isLoading } = useProfileQuery();
  const isStudent = useAuthStore((s) => s.isStudent);
  const updateMutation = useUpdateProfileMutation();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(buildSchema(isStudent)),
  });

  const selectedState = watch('state');
  const { data: states, isLoading: statesLoading, isError: statesError } = useNgStatesQuery();
  const { data: lgas, isLoading: lgasLoading } = useNgLgasQuery(selectedState ?? '');

  useEffect(() => {
    if (!profile) return;
    reset({
      fullName: profile.fullName,
      bio: profile.bio ?? undefined,
      hourlyRate: profile.hourlyRate,
      state: profile.state,
      lga: profile.lga,
      yearsExperience: profile.yearsExperience ?? undefined,
      languages: profile.languages ?? [],
      skills: profile.skills ?? [],
      institution: profile.institution ?? undefined,
      gradYear: profile.gradYear ?? undefined,
      fieldOfStudy: profile.fieldOfStudy ?? undefined,
    });
  }, [profile, reset]);

  useEffect(() => {
    if (profile?.state && states?.includes(profile.state)) setValue('state', profile.state);
  }, [states, profile?.state, setValue]);

  useEffect(() => {
    if (profile?.lga && lgas?.includes(profile.lga)) setValue('lga', profile.lga);
  }, [lgas, profile?.lga, setValue]);

  if (isLoading) return <ProfileFormSkeleton />;

  const onSubmit = (data: FormOutput) => {
    updateMutation.mutate({
      fullName: data.fullName,
      bio: data.bio,
      workerType: profile?.role,
      hourlyRate: data.hourlyRate,
      state: data.state,
      lga: data.lga,
      yearsExperience: data.yearsExperience,
      languages: data.languages ?? [],
      skills: data.skills ?? [],
      ...(isStudent ? { institution: data.institution, gradYear: data.gradYear, fieldOfStudy: data.fieldOfStudy } : {}),
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 rounded-2xl border border-landing-border bg-white p-6 shadow-sm">
      <AvatarUpload currentUrl={profile?.avatarUrl ?? null} />

      {/* Section 1: Basic Information */}
      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-landing-accent flex items-center gap-1.5">
          <IconUser className="h-4 w-4" /> Personal &amp; Billing Details
        </h3>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <AuthInput
            label="Full Name"
            icon={<IconUser className="h-4.5 w-4.5" />}
            placeholder="e.g. Ada Okafor"
            error={errors.fullName?.message}
            {...register('fullName')}
          />

          <AuthInput
            label="Hourly Rate (₦/hr)"
            icon={<IconWallet className="h-4.5 w-4.5" />}
            type="number"
            placeholder="4500"
            error={errors.hourlyRate?.message}
            {...register('hourlyRate')}
          />
        </div>
      </div>

      {/* Section 2: Location */}
      <div className="border-t border-landing-border/60 pt-5">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-landing-accent flex items-center gap-1.5">
          <IconMapPin className="h-4 w-4" /> Location &amp; Coverage Area
        </h3>
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <label className="mb-4 block">
            <span className="mb-1.5 block text-xs font-semibold text-landing-ink-soft">State</span>
            <select
              {...register('state', { onChange: () => setValue('lga', '') })}
              disabled={statesLoading}
              className="w-full rounded-xl border border-landing-border bg-white px-3.5 py-2.5 text-sm text-landing-ink focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 disabled:opacity-60 transition-all"
            >
              <option value="">{statesLoading ? 'Loading states...' : '-- Select State --'}</option>
              {states?.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {statesError && <span className="mt-1.5 block text-[11px] text-red-500">Couldn&rsquo;t load states — refresh to try again.</span>}
            {errors.state && <span className="mt-1.5 block text-[11px] text-red-500">{errors.state.message}</span>}
          </label>

          <label className="mb-4 block">
            <span className="mb-1.5 block text-xs font-semibold text-landing-ink-soft">City / LGA</span>
            <select
              {...register('lga')}
              disabled={!selectedState || lgasLoading}
              className="w-full rounded-xl border border-landing-border bg-white px-3.5 py-2.5 text-sm text-landing-ink focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 disabled:opacity-60 transition-all"
            >
              <option value="">{!selectedState ? 'Select state first' : lgasLoading ? 'Loading LGAs...' : '-- Select LGA --'}</option>
              {lgas?.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
            {errors.lga && <span className="mt-1.5 block text-[11px] text-red-500">{errors.lga.message}</span>}
          </label>
        </div>
      </div>

      {/* Section 3: Professional Experience & Bio */}
      <div className="border-t border-landing-border/60 pt-5">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-landing-accent flex items-center gap-1.5">
          <IconBriefcase className="h-4 w-4" /> Professional Bio &amp; Experience
        </h3>

        <AuthInput
          label="Years of Caregiving Experience"
          icon={<IconBriefcase className="h-4.5 w-4.5" />}
          type="number"
          placeholder="3"
          {...register('yearsExperience')}
        />

        <label className="mb-4 block">
          <span className="mb-1.5 flex items-center justify-between text-xs font-semibold text-landing-ink-soft">
            Professional Bio <span className="font-normal text-landing-ink-soft/70">(Optional, Max 500 characters)</span>
          </span>
          <textarea
            {...register('bio')}
            rows={3}
            maxLength={500}
            placeholder="Briefly describe your background, specialty care expertise, and approach to client care..."
            className="w-full rounded-xl border border-landing-border bg-white px-3.5 py-2.5 text-sm text-landing-ink placeholder:text-landing-ink-soft/50 focus:border-landing-accent focus:outline-none focus:ring-2 focus:ring-landing-accent/20 transition-all"
          />
          {errors.bio && <span className="mt-1.5 block text-[11px] text-red-500">{errors.bio.message}</span>}
        </label>
      </div>

      {/* Section 4: Skills & Languages */}
      <div className="border-t border-landing-border/60 pt-5 space-y-4">
        <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-landing-accent">
          Skills &amp; Languages
        </h3>
        <TagInput label="Skills & Specialties" values={watch('skills') ?? []} onChange={(v) => setValue('skills', v)} placeholder="e.g. Wound Care, Elderly Assistance — press Enter" />
        <TagInput label="Languages Spoken" values={watch('languages') ?? []} onChange={(v) => setValue('languages', v)} placeholder="e.g. English, Yoruba, Igbo — press Enter" />
      </div>

      {/* Section 5: Student Details */}
      {isStudent && (
        <div className="rounded-xl border border-hs-600/30 bg-hs-100/50 p-4">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-hs-900">
            <IconGraduationCap className="h-4 w-4 text-hs-800" /> Student Verification Details
          </p>
          <AuthInput
            label="Educational Institution"
            icon={<IconBook className="h-4.5 w-4.5" />}
            placeholder="University of Lagos"
            error={errors.institution?.message}
            {...register('institution')}
          />
          <AuthInput
            label="Field of Study"
            icon={<IconBook className="h-4.5 w-4.5" />}
            placeholder="Nursing Science / Medicine"
            {...register('fieldOfStudy')}
          />
          <AuthInput
            label="Expected Graduation Year"
            icon={<IconCalendar className="h-4.5 w-4.5" />}
            type="number"
            placeholder="2027"
            {...register('gradYear')}
          />
        </div>
      )}

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={updateMutation.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-landing-accent py-3.5 text-sm font-bold text-white shadow-sm hover:bg-landing-accent-strong disabled:opacity-50 transition-all"
        >
          {updateMutation.isPending ? 'Saving Profile Updates...' : 'Save Profile Changes'}
          {!updateMutation.isPending && <IconArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </form>
  );
}

function ProfileFormSkeleton() {
  return <div className="h-[32rem] animate-pulse rounded-2xl border border-landing-border bg-white" />;
}
