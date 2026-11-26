import { AuthShell } from '@/features/auth/components/auth-shell';
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form';

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      badge="Worker portal"
      title="Forgot your password?"
      subtitle="Enter the email or phone number on your account and we'll send you a reset code."
      switchPrompt="Remembered it?"
      switchLabel="Back to sign in"
      switchHref="/login"
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
