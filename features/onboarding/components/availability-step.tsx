'use client';

import { IconArrowLeft, IconArrowRight } from '@/components/shared/icons';

export const AVAILABILITY_PRESETS = ['Weekday mornings', 'Weekday afternoons', 'Weekday evenings', 'Weekends', 'Flexible / all days'] as const;

interface AvailabilityStepProps {
  selected: string[];
  onChange: (selected: string[]) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function AvailabilityStep({ selected, onChange, onBack, onContinue }: AvailabilityStepProps) {
  const toggle = (preset: string) => {
    onChange(selected.includes(preset) ? selected.filter((p) => p !== preset) : [...selected, preset]);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-landing-ink">When are you available?</h2>
      <p className="mt-1.5 text-sm text-landing-ink-soft">Pick a starting schedule — you can fine-tune it any time from your dashboard.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {AVAILABILITY_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => toggle(preset)}
            className={`rounded-full border px-4 py-2 text-sm font-medium ${
              selected.includes(preset) ? 'border-landing-accent bg-landing-accent/10 text-landing-accent' : 'border-landing-border bg-landing-bg-alt text-landing-ink-soft'
            }`}
          >
            {preset}
          </button>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-landing-border pt-6">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm font-medium text-landing-ink-soft hover:text-landing-ink">
          <IconArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          onClick={onContinue}
          disabled={selected.length === 0}
          className="flex items-center gap-1.5 rounded-full bg-landing-accent px-6 py-2.5 text-sm font-medium text-white hover:bg-landing-accent-strong disabled:opacity-40"
        >
          Continue <IconArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
