import React from 'react'
import Link from 'next/link'
import { STEPS } from '@/public/data'
import { IconArrowRight } from '@/public/icons'

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="relative overflow-hidden bg-landing-bg-alt/60 py-20">
      <div className="pointer-events-none absolute bottom-0 left-0 h-80 w-80 blob-cream opacity-40" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="mb-16 text-center">
          <h2 className="text-section-title font-bold tracking-tight">How it works</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-landing-ink-soft">
            Three simple steps from sign-up to your first paid booking.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:gap-12">
          {STEPS.map(({ step, Icon, title, body, tags }, index) => (
            <div key={step} className="relative flex flex-col gap-5 text-left">
              {index < STEPS.length - 1 && (
                <div className="absolute top-8 left-[calc(50%+1.75rem)] hidden h-px w-[calc(100%-3.5rem)] bg-gradient-to-r from-landing-accent/30 to-transparent md:block" />
              )}

              <div className="flex items-center gap-4">
                <span className="text-3xl font-black leading-none tracking-tighter text-landing-accent/25">
                  {step}
                </span>
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-landing-accent shadow-md">
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xl font-bold text-landing-ink">{title}</h3>
                <p className="mb-4 text-sm leading-relaxed text-landing-ink-soft">{body}</p>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-landing-accent/15 bg-landing-accent/8 px-2.5 py-1 text-xs font-semibold text-landing-accent"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-full bg-landing-accent px-8 py-4 text-base font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-landing-accent-strong"
          >
            Start your application
            <IconArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default HowItWorksSection