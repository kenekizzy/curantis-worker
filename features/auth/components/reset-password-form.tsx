'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/utils';
import { AuthInput } from './auth-input';
import { IconLock, IconEye, IconEyeOff, IconArrowRight } from '@/components/shared/icons';

const schema = z
  .object({
    code: z.string().length(6, 'Enter the 6-digit code'),
    password: z
      .string()
      .min(8)
      .regex(/^(?=.*[A-Z])(?=.*\d).+$/, 'Must include an uppercase letter and a number'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

interface ResetPasswordFormProps {
  identifier: string;
}

export function ResetPasswordForm({ identifier }: ResetPasswordFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    try {
      await apiClient.post('/auth/password/reset', {
        identifier,
        code: data.code,
        newPassword: data.password,
      });
      router.push('/login');
    } catch {
      setError('code', { message: 'Invalid or expired code' });
    }
  };

  const resend = async () => {
    setResendState('sending');
    try {
      await apiClient.post('/auth/password/forgot', { identifier });
      setResendState('sent');
    } catch (err) {
      setResendState('idle');
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <AuthInput
          label="Reset code"
          placeholder="000000"
          maxLength={6}
          error={errors.code?.message}
          {...register('code')}
        />

        <AuthInput
          label="New password"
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
          error={errors.password?.message}
          {...register('password')}
        />

        <AuthInput
          label="Confirm new password"
          icon={<IconLock className="h-4.5 w-4.5" />}
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-landing-accent py-3 text-sm font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
        >
          {isSubmitting ? 'Resetting...' : 'Reset password'}
          {!isSubmitting && <IconArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <button
        onClick={resend}
        disabled={resendState !== 'idle'}
        className="mt-4 w-full text-center text-sm font-medium text-landing-accent hover:text-landing-accent-strong disabled:opacity-50"
      >
        {resendState === 'sent' ? 'Code resent' : 'Resend code'}
      </button>
    </>
  );
}
