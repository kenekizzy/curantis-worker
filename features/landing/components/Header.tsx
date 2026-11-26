import React from 'react'
import Link from 'next/link'
import { IconArrowRight } from '@/public/icons'
import { NAV_LINKS } from '@/public/data'

const Header = () => {
  return (
    <header className="sticky top-0 z-20 border-b border-landing-border bg-landing-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-landing-accent">
              <span className="h-3.5 w-3.5 rounded-sm border-2 border-landing-bg" />
            </span>
            <span className="text-sm font-semibold tracking-tight">
              CareGiverNG <span className="text-landing-accent">Worker</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 sm:flex">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="text-sm text-landing-ink-soft hover:text-landing-ink">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium hover:text-landing-accent">
              Log in
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-1.5 rounded-full bg-landing-accent px-4 py-2 text-sm font-medium text-white hover:bg-landing-accent-strong"
            >
              Get started <IconArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>
  )
}

export default Header