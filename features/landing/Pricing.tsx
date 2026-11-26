import React from 'react'
import { IconShield, IconCheck, IconArrowRight } from '@/public/icons'
import Link from 'next/link'

const plans = [
  {
    name: 'Healthcare Worker',
    tagline: 'For licensed professionals',
    price: 'Free',
    period: 'to register — always',
    description: 'Full platform access with no subscription — you only ever pay a commission on completed bookings.',
    features: [
      'No sign-up or monthly fees',
      'Set your own hourly rate',
      'Keep 90% of every booking',
      'Escrow-protected payouts',
      '10% commission — only on completed bookings',
    ],
    cta: 'Register as Worker',
    highlighted: true,
  },
  {
    name: 'Healthcare Student',
    tagline: 'For nursing & health science students',
    price: 'Free',
    period: '— one-time registration, forever',
    description:
      'Everything you need to start earning while you study, including the exam-period pause and student-specific role matching.',
    features: [
      'Student ID verification',
      'Non-clinical role matching',
      'Unlimited exam-period pauses',
      'Keep 90% of every booking',
      '10% commission — only on completed bookings',
    ],
    cta: 'Register as Student',
    highlighted: false,
  },
]

const Pricing = () => {
  return (
    <section id="pricing" className="relative overflow-hidden border-y border-landing-border bg-landing-bg-alt/60 py-20">
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 blob-cream opacity-40" />

      <div className="relative z-10 mx-auto max-w-5xl px-6">
        <div className="mb-14 text-center">
          <span className="inline-block rounded-full border border-landing-accent/15 bg-landing-accent/8 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-landing-accent">
            Simple, honest pricing
          </span>
          <h2 className="mt-3 text-section-title font-bold tracking-tight">Free to join. You only pay when you earn.</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-landing-ink-soft">
            No registration fees, no monthly subscription. CareGiverNG takes a small commission only from
            completed, paid-out bookings — never to let you sign up.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col gap-6 rounded-3xl border p-8 feature-card-hover ${
                plan.highlighted
                  ? 'border-landing-dark bg-landing-dark shadow-xl'
                  : 'border-landing-border bg-landing-bg shadow-sm'
              }`}
            >
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-widest text-landing-accent">{plan.tagline}</p>
                <h3 className={`mb-3 text-xl font-bold ${plan.highlighted ? 'text-white' : 'text-landing-ink'}`}>
                  {plan.name}
                </h3>
                <div className="mb-4 flex items-baseline gap-2">
                  <span className="text-4xl font-black tracking-tight text-landing-accent">{plan.price}</span>
                  <span className={`text-sm font-medium ${plan.highlighted ? 'text-white/60' : 'text-landing-ink-soft'}`}>
                    {plan.period}
                  </span>
                </div>
                <p className={`text-sm leading-relaxed ${plan.highlighted ? 'text-white/70' : 'text-landing-ink-soft'}`}>
                  {plan.description}
                </p>
              </div>

              <ul className="flex flex-1 flex-col gap-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-landing-accent/15">
                      <IconCheck className="h-3 w-3 text-landing-accent" />
                    </div>
                    <span className={`text-sm font-medium ${plan.highlighted ? 'text-white/85' : 'text-landing-ink'}`}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href="/register"
                className={`group inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-bold transition-all duration-300 hover:-translate-y-0.5 ${
                  plan.highlighted
                    ? 'bg-landing-accent text-white shadow-md hover:bg-landing-accent-strong'
                    : 'bg-landing-dark text-white shadow-sm hover:opacity-90'
                }`}
              >
                {plan.cta}
                <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-8 flex max-w-lg items-center justify-center gap-1.5 text-center text-[11px] text-landing-ink-soft">
          <IconShield className="h-3.5 w-3.5 shrink-0 text-landing-accent" />
          Commission is only ever deducted from a completed, paid-out booking. Funds are held in escrow and
          released 24 hours after job completion.
        </p>
      </div>
    </section>
  )
}

export default Pricing