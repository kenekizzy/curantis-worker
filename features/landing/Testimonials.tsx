import React from 'react'
import { TESTIMONIALS, STATS } from '@/public/data'
import { IconStar } from '@/public/icons'

const Testimonials = () => {
  return (
    <section className="relative overflow-hidden bg-landing-bg py-20">
      <div className="pointer-events-none absolute top-0 right-0 h-96 w-96 blob-amber opacity-25" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="mb-14 text-center">
          <span className="inline-block rounded-full border border-landing-accent/15 bg-landing-accent/8 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-landing-accent">
            Real caregiver stories
          </span>
          <h2 className="mt-3 text-section-title font-bold tracking-tight">Hear from our community</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-landing-ink-soft">
            Over 4,200 caregivers across Nigeria trust CareGiverNG Worker for their livelihood.
          </p>
        </div>

        <div className="grid gap-6 text-left sm:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="flex flex-col gap-5 rounded-2xl border border-landing-border bg-landing-bg p-7 shadow-sm feature-card-hover"
            >
              <div className="flex gap-0.5 text-landing-accent">
                {Array.from({ length: 5 }).map((_, i) => (
                  <IconStar key={i} className="h-4 w-4" />
                ))}
              </div>

              <blockquote className="flex-1 text-sm leading-relaxed text-landing-ink">
                &ldquo;{t.quote}&rdquo;
              </blockquote>

              <div className="flex items-center gap-3 rounded-xl border border-landing-accent/12 bg-landing-accent/6 px-4 py-3">
                <div>
                  <p className="text-lg font-black text-landing-accent">{t.stat}</p>
                  <p className="text-xs font-semibold text-landing-ink-soft">{t.statLabel}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-landing-border pt-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-landing-accent/15 text-xs font-semibold text-landing-accent ring-2 ring-landing-accent/20">
                  {t.initials}
                </span>
                <div>
                  <p className="text-sm font-bold">{t.name}</p>
                  <p className="text-xs font-medium text-landing-ink-soft">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-8 border-t border-landing-border pt-10">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-2xl font-black text-landing-accent">{s.value}</p>
              <p className="mt-0.5 text-xs font-semibold text-landing-ink-soft">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonials