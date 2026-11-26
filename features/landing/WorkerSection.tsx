import React from 'react'
import Link from 'next/link'
import { IconShield, IconCheck, IconArrowRight } from '@/public/icons'
import { IconGraduationCap } from '@/components/shared/icons'

const workerTypes = [
  {
    tag: 'Healthcare Worker',
    TagIcon: IconShield,
    title: 'Licensed professionals,\npaid what they\'re worth.',
    description:
      'Registered nurses, midwives, and community health workers offering nursing, post-hospital, and clinical care — with full credential verification and escrow-protected earnings.',
    bullets: [
      'Nursing & post-hospital care',
      'Clinical support roles',
      'Full NIN + credential check',
      'Earn ₦60k–₦150k/month',
    ],
    image: 'https://img.rocket.new/generatedImages/rocket_gen_img_1d3a6fd22-1772284612992.png',
    imageAlt: 'Licensed Nigerian nurse in white uniform reviewing patient notes in a well-lit clinic room',
    cta: 'Join as a Healthcare Worker',
    bg: 'bg-landing-dark',
    textColor: 'text-white',
    mutedColor: 'text-white/70',
  },
  {
    tag: 'Healthcare Student',
    TagIcon: IconGraduationCap,
    title: 'Build real experience\nwhile you study.',
    description:
      'Nursing and health science students taking on paid, non-clinical support roles that fit around your timetable — with an exam-period pause built right in.',
    bullets: [
      'Non-clinical support roles',
      'Exam-period pause feature',
      'Flexible 10–25 hrs/week',
      'Earn ₦25k–₦60k/month',
    ],
    image: 'https://img.rocket.new/generatedImages/rocket_gen_img_1abb31647-1772095671939.png',
    imageAlt: 'Young Nigerian healthcare student in scrubs studying notes in a bright university common room',
    cta: 'Join as a Student',
    bg: 'bg-landing-bg border border-landing-border',
    textColor: 'text-landing-ink',
    mutedColor: 'text-landing-ink-soft',
  },
];

const WorkerSection = () => {
  return (
    <section id="worker-types" className="border-y border-landing-border bg-landing-bg-alt/60">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center">
          <h2 className="text-section-title font-bold tracking-tight">Which describes you?</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-landing-ink-soft">
            CareGiverNG Worker is built for two distinct groups — each with their own tailored experience.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {workerTypes.map((type) => (
            <div key={type.tag} className={`${type.bg} rounded-3xl overflow-hidden feature-card-hover`}>
              {/* Image */}
              <div className="relative h-52 overflow-hidden">
                <img src={type.image} alt={type.imageAlt} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute left-4 top-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-landing-accent px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
                    <type.TagIcon className="h-3 w-3" />
                    {type.tag}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="flex flex-col gap-5 p-8">
                <h3 className={`text-2xl font-bold leading-tight whitespace-pre-line ${type.textColor}`}>
                  {type.title}
                </h3>
                <p className={`text-sm leading-relaxed ${type.mutedColor}`}>{type.description}</p>

                <ul className="flex flex-col gap-2.5">
                  {type.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-center gap-2.5">
                      <IconCheck className="h-4 w-4 shrink-0 text-landing-accent" />
                      <span className={`text-sm font-medium ${type.mutedColor}`}>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className="group mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-landing-accent px-6 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-landing-accent-strong"
                >
                  {type.cta}
                  <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WorkerSection