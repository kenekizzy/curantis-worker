import React from 'react'
import Link from 'next/link'
import { NAV_LINKS } from '@/public/data'

const Footer = () => {
  return (
    <footer className="border-t border-landing-border">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-10 sm:flex-row sm:justify-between">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-landing-accent">
              <span className="h-3 w-3 rounded-sm border-2 border-landing-bg" />
            </span>
            CareGiverNG <span className="text-landing-accent">Worker</span>
          </span>
          <nav className="flex flex-wrap items-center justify-center gap-5 text-xs text-landing-ink-soft">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="hover:text-landing-ink">
                {link.label}
              </a>
            ))}
          </nav>
          <span className="text-xs text-landing-ink-soft">&copy; {new Date().getFullYear()} CareGiverNG</span>
        </div>
      </footer>
  )
}

export default Footer