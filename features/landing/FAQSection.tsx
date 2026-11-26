'use client'

import React, { useState } from 'react'
import { IconPlus, IconArrowRight } from '@/public/icons'
import { FAQS } from '@/public/data'

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const toggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index))
  }

  return (
    <section id="faq" className="relative overflow-hidden bg-landing-bg-alt/60 py-20">
      <div className="pointer-events-none absolute top-0 left-0 h-72 w-72 blob-amber opacity-20" />

      <div className="relative z-10 mx-auto max-w-3xl px-6">
        <div className="mb-14 text-center">
          <span className="inline-block rounded-full border border-landing-accent/15 bg-landing-accent/8 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-landing-accent">
            Common questions
          </span>
          <h2 className="mt-3 text-section-title font-bold tracking-tight">Frequently asked questions</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-landing-ink-soft">
            Everything you need to know before you register and start earning.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {FAQS.map(({ q, a }, index) => {
            const isOpen = openIndex === index
            const number = String(index + 1).padStart(2, '0')
            return (
              <div
                key={q}
                className={`overflow-hidden rounded-2xl border bg-landing-bg transition-all duration-300 ${
                  isOpen ? 'border-landing-accent/30 shadow-md' : 'border-landing-border hover:border-landing-accent/20'
                }`}
              >
                <button
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left"
                  onClick={() => toggle(index)}
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-4">
                    <span className="w-7 shrink-0 font-mono text-sm font-black tracking-widest text-landing-accent/40">
                      {number}
                    </span>
                    <h3 className={`text-base font-semibold transition-colors duration-200 ${isOpen ? 'text-landing-accent' : 'text-landing-ink'}`}>
                      {q}
                    </h3>
                  </div>
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                      isOpen ? 'rotate-45 bg-landing-accent text-white' : 'bg-landing-bg-alt text-landing-ink-soft'
                    }`}
                  >
                    <IconPlus className="h-4 w-4" />
                  </div>
                </button>

                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="px-6 pb-6 pl-[4.25rem]">
                    <p className="text-sm leading-relaxed text-landing-ink-soft">{a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="mb-5 text-sm text-landing-ink-soft">Still have questions? Our team is happy to help.</p>
          <a
            href="mailto:support@caregiverng.example"
            className="group inline-flex items-center gap-2 rounded-full bg-landing-accent px-7 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-landing-accent-strong"
          >
            Contact support
            <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  )
}

export default FAQSection