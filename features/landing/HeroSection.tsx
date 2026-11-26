import Link from 'next/link';
import React from 'react'
import { IconArrowRight, IconCalendar, IconShield, IconStar, IconWallet } from '../../public/icons';

const trustBadges = [
  { Icon: IconShield, label: 'NIN-verified' },
  { Icon: IconWallet, label: 'Escrow-protected payouts' },
  { Icon: IconCalendar, label: 'Cancel or pause any time' },
];

const floatingStats = [
  { label: 'Active caregivers', value: '4,200+' },
  { label: 'Avg. monthly earnings', value: '₦85k' },
  { label: 'Payment success', value: '98%' },
];

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden grid-bg">
      {/* Background atmosphere */}
      <div className="absolute inset-0 hero-glow pointer-events-none" />
      <div className="animate-blob absolute top-1/4 left-1/4 h-[500px] w-[500px] blob-amber opacity-60 pointer-events-none" />
      <div className="animate-blob-delayed absolute bottom-1/4 right-1/4 h-[400px] w-[400px] blob-cream opacity-50 pointer-events-none" />

      <div className="relative z-10 mx-auto grid max-w-6xl gap-12 px-6 py-16 sm:py-24 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-landing-border px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-landing-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-landing-accent" />
            For Healthcare Workers &amp; Students
          </span>

          <h1 className="mt-5 text-hero-xl font-extrabold leading-[1.08] tracking-tight">
            Care work that <span className="text-landing-accent">pays fairly,</span> on your schedule.
          </h1>

          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-landing-ink-soft">
            Join Nigeria&rsquo;s trusted healthcare marketplace. Get discovered by verified families, manage your
            own availability, and receive secure escrow payouts — every single time.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="flex items-center gap-1.5 rounded-full bg-landing-accent px-6 py-3 text-sm font-medium text-white hover:bg-landing-accent-strong"
            >
              Create your profile <IconArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-landing-ink/20 px-6 py-3 text-sm font-medium hover:bg-landing-bg-alt"
            >
              I already have an account
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-landing-ink-soft">
            {trustBadges.map(({ Icon, label }) => (
              <span key={label} className="flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 text-landing-accent" /> {label}
              </span>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-gradient-to-br from-landing-accent/25 via-landing-bg-alt to-landing-accent/10">
            <img src="https://img.rocket.new/generatedImages/rocket_gen_img_1abb31647-1772095671939.png" alt="Nigerian healthcare worker in scrubs smiling warmly in a bright clinical environment" className='h-full w-full object-cover' />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/60 via-foreground/10 to-transparent p-5 pt-16">
              <p className="text-[10px] font-medium uppercase tracking-wide text-white/70">Featured caregiver</p>
              <p className="text-base font-semibold text-white">Adaeze Okonkwo, RN</p>
              <p className="text-xs text-white/70">Lagos · Joined 2024 · ₦92k/mo avg</p>
            </div>
          </div>

          <div className="animate-float-delayed glass-card absolute -left-4 bottom-24 flex items-center gap-2 rounded-2xl border border-landing-border bg-white px-4 py-3 shadow-lg sm:-left-8">
            <IconStar className="h-5 w-5 text-landing-accent" />
            <div>
              <p className="text-sm font-semibold">4.9 / 5.0</p>
              <p className="text-[11px] text-landing-ink-soft">Worker rating avg.</p>
            </div>
          </div>

          <div className="animate-float absolute -right-2 -top-6 hidden w-48 rounded-2xl border border-landing-border bg-white p-4 shadow-lg sm:block">
            <p className="text-[10px] font-medium uppercase tracking-wide text-landing-ink-soft">Platform stats</p>
            <dl className="mt-2 space-y-1.5 text-xs">
              {floatingStats.map(({ label, value }, i) => (
                <div
                  key={label}
                  className={`flex items-center justify-between ${i === floatingStats.length - 1 ? 'border-t border-landing-border pt-1.5' : ''}`}
                >
                  <dt className="text-landing-ink-soft">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 flex items-center gap-1 text-[10px] text-landing-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-landing-accent" /> Live data
            </p>
          </div>

          <div className="absolute -z-10 inset-0 rounded-3xl border border-landing-accent/15 translate-x-3 translate-y-3" />
        </div>
      </div>
    </section>
  )
}

export default HeroSection