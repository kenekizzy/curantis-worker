'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiClient } from '@/lib/api-client';
import { AuthInput } from './auth-input';
import { IconMail, IconArrowRight } from '@/components/shared/icons';

const schema = z.object({
  identifier: z.string().min(1, 'Enter your email or phone number'),
});

type FormValues = z.infer<typeof schema>;

export function ForgotPasswordForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormValues) => {
    // Always advance regardless of outcome — surfacing "account not found" here
    // would let this form be used to enumerate registered users.
    try {
      await apiClient.post('/auth/password/forgot', data);
    } catch {
      // ignore — backend returns success for unknown identifiers too
    }
    router.push(`/forgot-password/reset?identifier=${encodeURIComponent(data.identifier)}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <AuthInput
        label="Email or phone number"
        icon={<IconMail className="h-4.5 w-4.5" />}
        placeholder="you@example.com"
        autoComplete="username"
        error={errors.identifier?.message}
        {...register('identifier')}
      />

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-full bg-landing-accent py-3 text-sm font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
      >
        {isSubmitting ? 'Sending code...' : 'Send reset code'}
        {!isSubmitting && <IconArrowRight className="h-4 w-4" />}
      </button>
    </form>
  );
}
