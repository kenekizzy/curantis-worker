import React from 'react'
import { IconCheck } from '@/public/icons'
import { FEATURES } from '@/public/data'

const FeaturesSection = () => {
  return (
    <section className="relative overflow-hidden border-y border-landing-border bg-landing-bg-alt/60 py-20">
      <div className="pointer-events-none absolute top-0 right-0 h-96 w-96 blob-amber opacity-30" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <span className="inline-block rounded-full border border-landing-accent/15 bg-landing-accent/8 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-landing-accent">
            Why caregivers choose us
          </span>
          <h2 className="mt-3 text-section-title font-bold tracking-tight">Everything you need to thrive</h2>
          <p className="mt-3 text-sm leading-relaxed text-landing-ink-soft">
            Built specifically for Nigerian healthcare workers and students — with the tools and protections you
            deserve.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {FEATURES.map(({ Icon, title, body, tag }) => (
            <div
              key={title}
              className="flex flex-col gap-5 rounded-2xl border border-landing-border bg-gradient-to-br from-landing-accent/6 to-transparent p-8 feature-card-hover"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-landing-accent/10 text-landing-accent">
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <h3 className="mb-2 text-lg font-bold text-landing-ink">{title}</h3>
                <p className="text-sm leading-relaxed text-landing-ink-soft">{body}</p>
              </div>
              <div className="mt-auto flex items-center gap-2 text-xs font-semibold text-landing-accent">
                <IconCheck className="h-3.5 w-3.5" />
                <span>{tag}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturesSection