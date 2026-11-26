import Link from 'next/link';
import { ReactNode } from 'react';
import { IconArrowLeft, IconCheck } from '@/components/shared/icons';

interface OnboardingShellProps {
  steps: string[];
  currentStep: number;
  children: ReactNode;
}

export function OnboardingShell({ steps, currentStep, children }: OnboardingShellProps) {
  return (
    <div className="landing-page relative min-h-screen overflow-hidden bg-landing-bg">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--color-landing-border) 1px, transparent 1px), linear-gradient(to bottom, var(--color-landing-border) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-landing-accent/20 blur-3xl" />

      <div className="relative flex min-h-screen flex-col">
        <header className="mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-landing-accent">
              <span className="h-3.5 w-3.5 rounded-sm border-2 border-landing-bg" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-landing-ink">
              CareGiverNG <span className="text-landing-accent">Worker</span>
            </span>
          </Link>
          <Link href="/" className="flex items-center gap-1.5 text-sm text-landing-ink-soft hover:text-landing-ink">
            <IconArrowLeft className="h-4 w-4" /> Back to home
          </Link>
        </header>

        <div className="mx-auto w-full max-w-2xl px-6 pb-6">
          <div className="flex items-start">
            {steps.map((label, i) => (
              <div key={label} className="contents">
                <div className="flex flex-col items-center gap-2">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      i < currentStep
                        ? 'bg-landing-accent text-white'
                        : i === currentStep
                          ? 'border-2 border-landing-accent text-landing-accent'
                          : 'border-2 border-landing-border text-landing-ink-soft'
                    }`}
                  >
                    {i < currentStep ? <IconCheck className="h-4 w-4" /> : i + 1}
                  </span>
                  <span
                    className={`text-center text-[11px] font-medium ${
                      i === currentStep ? 'text-landing-accent' : i < currentStep ? 'text-landing-ink' : 'text-landing-ink-soft'
                    }`}
                  >
                    {label}
                  </span>
                </div>
                {i < steps.length - 1 && <div className={`mt-4 h-0.5 flex-1 ${i < currentStep ? 'bg-landing-accent' : 'bg-landing-border'}`} />}
              </div>
            ))}
          </div>
        </div>

        <main className="flex flex-1 justify-center px-6 pb-10 pt-2">
          <div className="h-fit w-full max-w-2xl rounded-3xl border border-landing-border bg-white p-8 shadow-xl shadow-landing-ink/5">
            {children}
          </div>
        </main>

        <div className="mx-auto w-full max-w-2xl px-6 pb-12 text-center text-sm text-landing-ink-soft">
          Already have an account?{' '}
          <Link href="/login" className="font-medium text-landing-accent hover:text-landing-accent-strong">
            Sign in instead
          </Link>
        </div>
      </div>
    </div>
  );
}
