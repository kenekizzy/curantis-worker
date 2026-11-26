'use client';

import { useVerificationProgress } from '../hooks/use-verification-progress';
import { IconCheck } from '@/components/shared/icons';

export function VerificationProgress() {
  const { percent, steps, isLoading } = useVerificationProgress();

  if (isLoading) return <div className="h-40 animate-pulse rounded-2xl border border-landing-border bg-white" />;

  return (
    <div className="rounded-2xl border border-landing-border bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-landing-ink">Verification progress</span>
        <span className="text-sm font-semibold text-landing-accent">{percent}%</span>
      </div>

      <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-landing-bg-alt">
        <div className="h-full rounded-full bg-landing-accent transition-all" style={{ width: `${percent}%` }} />
      </div>

      <ul className="space-y-1.5">
        {steps.map((step) => (
          <li key={step.label} className="flex items-center gap-2 text-xs">
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                step.state === 'done'
                  ? 'bg-[--color-verified] text-white'
                  : step.state === 'in_review'
                    ? 'bg-[--color-pending]/20'
                    : 'bg-landing-bg-alt'
              }`}
            >
              {step.state === 'done' && <IconCheck className="h-2.5 w-2.5" />}
              {step.state === 'in_review' && <span className="h-1.5 w-1.5 rounded-full bg-[--color-pending]" />}
            </span>
            <span className={step.state === 'done' ? 'text-landing-ink' : 'text-landing-ink-soft'}>
              {step.label}
              {step.state === 'in_review' && ' — in review'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
