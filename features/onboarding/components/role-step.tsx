'use client';

import { IconBriefcase, IconGraduationCap, IconShield, IconWallet, IconLock, IconArrowRight } from '@/components/shared/icons';

const ROLE_CARDS = [
  {
    role: 'hw' as const,
    title: 'Healthcare Worker',
    body: 'Qualified nurses, caregivers, therapists, and health aides ready to earn on their schedule.',
    tags: ['RN', 'HHA', 'Midwife', 'Physio'],
    Icon: IconBriefcase,
  },
  {
    role: 'hs' as const,
    title: 'Healthcare Student',
    body: 'Final-year and postgraduate students gaining real-world experience while earning.',
    tags: ['Nursing', 'Medicine', 'Pharmacy', 'Lab Sci'],
    Icon: IconGraduationCap,
  },
];

export function RoleStep({ role, onContinue }: { role: 'hw' | 'hs'; onContinue: () => void }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-landing-ink">Join CareGiverNG</h2>
      <p className="mt-1.5 text-sm text-landing-ink-soft">Tell us who you are so we can personalise your experience.</p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ROLE_CARDS.map((card) => {
          const isSelected = card.role === role;
          return (
            <div key={card.role} className={`rounded-2xl border p-5 ${isSelected ? 'border-landing-accent bg-landing-bg-alt' : 'border-landing-border opacity-50'}`}>
              <card.Icon className={`h-6 w-6 ${isSelected ? 'text-landing-accent' : 'text-landing-ink-soft'}`} />
              <p className="mt-3 text-base font-semibold text-landing-ink">{card.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-landing-ink-soft">{card.body}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {card.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-landing-accent/10 px-2 py-0.5 text-[10px] font-medium text-landing-accent">
                    {tag}
                  </span>
                ))}
              </div>
              {!isSelected && <p className="mt-3 text-[10px] text-landing-ink-soft">Set during registration</p>}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-landing-ink-soft">
        <span className="flex items-center gap-1.5">
          <IconShield className="h-3.5 w-3.5 text-landing-accent" /> NIN-verified platform
        </span>
        <span className="flex items-center gap-1.5">
          <IconWallet className="h-3.5 w-3.5 text-landing-accent" /> Escrow-protected pay
        </span>
        <span className="flex items-center gap-1.5">
          <IconLock className="h-3.5 w-3.5 text-landing-accent" /> Your data is private
        </span>
      </div>

      <div className="mt-8 flex justify-end border-t border-landing-border pt-6">
        <button
          onClick={onContinue}
          className="flex items-center gap-1.5 rounded-full bg-landing-accent px-6 py-2.5 text-sm font-medium text-white hover:bg-landing-accent-strong"
        >
          Continue <IconArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
