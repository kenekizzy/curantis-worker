'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { AuthInput } from './auth-input';
import { IconMail, IconPhone, IconLock, IconEye, IconEyeOff, IconGoogle, IconArrowRight } from '@/components/shared/icons';

const NG_PHONE_REGEX = /^(\+234\d{10}|0\d{10})$/;

const schema = z.object({
  email: z.email(),
  phone: z
    .string()
    .optional()
    .refine((val) => !val || NG_PHONE_REGEX.test(val), 'Enter a valid Nigerian phone number'),
  password: z
    .string()
    .min(8)
    .regex(/^(?=.*[A-Z])(?=.*\d).+$/, 'Must include an uppercase letter and a number'),
  role: z.enum(['HW', 'HS']),
});

type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'HW' },
  });

  const onSubmit = async (data: FormOutput) => {
    const formData = {
      email: data.email,
      ...(data.phone ? { phone: data.phone } : {}),
      password: data.password,
      role: data.role,
    };
    try {
      await apiClient.post('/auth/register', formData);
      router.push(`/register/verify-otp?identifier=${encodeURIComponent(data.email)}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };
  // Role-specific details (institution/programme for HS, specialization for HW) are collected
  // later in onboarding — see academic-details-step.tsx / professional-details-step.tsx — so
  // registration itself is identical for both roles.

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <label className="mb-4 block">
        <span className="mb-1.5 block text-sm font-medium text-landing-ink">I am a</span>
        <select
          {...register('role')}
          className="w-full rounded-xl bg-landing-bg-alt px-3.5 py-2.5 text-sm text-landing-ink focus:outline-none focus:ring-2 focus:ring-landing-accent/40"
        >
          <option value="HW">Healthcare Worker</option>
          <option value="HS">Healthcare Student</option>
        </select>
        {errors.role && <span className="mt-1.5 block text-[11px] text-red-500">{errors.role.message}</span>}
      </label>

      <AuthInput
        label="Email address"
        icon={<IconMail className="h-4.5 w-4.5" />}
        type="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <AuthInput
        label="Phone number (optional)"
        icon={<IconPhone className="h-4.5 w-4.5" />}
        type="tel"
        placeholder="0801 234 5678"
        error={errors.phone?.message}
        {...register('phone')}
      />
      <AuthInput
        label="Password"
        icon={<IconLock className="h-4.5 w-4.5" />}
        type={showPassword ? 'text' : 'password'}
        placeholder="••••••••"
        endAdornment={
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="text-landing-ink-soft hover:text-landing-ink"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <IconEyeOff className="h-4.5 w-4.5" /> : <IconEye className="h-4.5 w-4.5" />}
          </button>
        }
        {...register('password')}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-landing-accent py-3 text-sm font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
      >
        {isSubmitting ? 'Creating account...' : 'Create account'}
        {!isSubmitting && <IconArrowRight className="h-4 w-4" />}
      </button>

      <div className="my-5 flex items-center gap-3 text-[11px] text-landing-ink-soft">
        <span className="h-px flex-1 bg-landing-border" />
        or continue with
        <span className="h-px flex-1 bg-landing-border" />
      </div>

      <a
        href={`${process.env.NEXT_PUBLIC_API_URL}/auth/google`}
        className="flex w-full items-center justify-center gap-2.5 rounded-full bg-landing-bg-alt py-3 text-sm font-medium text-landing-ink hover:opacity-90"
      >
        <IconGoogle className="h-4.5 w-4.5" /> Continue with Google
      </a>
    </form>
  );
}
