import { RegisterForm } from '@/features/auth/components/register-form';
import { AuthShell } from '@/features/auth/components/auth-shell';

const Register = () => {
  return (
    <AuthShell
      badge="Worker portal"
      title="Create your account"
      subtitle="Join Nigeria's trusted healthcare marketplace."
      switchPrompt="Already have an account?"
      switchLabel="Log in"
      switchHref="/login"
      footer={
        <>
          By registering you agree to our <span className="text-landing-accent">Terms of Service</span> and{' '}
          <span className="text-landing-accent">Privacy Policy</span>.
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}

export default Register