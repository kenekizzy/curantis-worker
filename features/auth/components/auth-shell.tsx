import Link from 'next/link';
import { ReactNode } from 'react';

interface AuthShellProps {
  badge: string;
  title: string;
  subtitle: string;
  switchPrompt: string;
  switchLabel: string;
  switchHref: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthShell({ badge, title, subtitle, switchPrompt, switchLabel, switchHref, children, footer }: AuthShellProps) {
  return (
    <div className="landing-page relative min-h-screen overflow-hidden bg-landing-bg">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--color-landing-border) 1px, transparent 1px), linear-gradient(to bottom, var(--color-landing-border) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-landing-accent/20 blur-3xl" />

      <div className="relative flex min-h-screen flex-col">
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-landing-accent">
              <span className="h-3.5 w-3.5 rounded-sm border-2 border-landing-bg" />
            </span>
            <span className="text-sm font-semibold tracking-tight text-landing-ink">
              CareGiverNG <span className="text-landing-accent">Worker</span>
            </span>
          </Link>
          <p className="text-sm text-landing-ink-soft">
            {switchPrompt}{' '}
            <Link href={switchHref} className="font-medium text-landing-accent hover:text-landing-accent-strong">
              {switchLabel}
            </Link>
          </p>
        </header>

        <main className="flex flex-1 justify-center px-6 pb-10 pt-6 sm:pt-14">
          <div className="h-fit w-full max-w-md rounded-3xl border border-landing-border bg-white p-8 shadow-xl shadow-landing-ink/5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-landing-accent/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-landing-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-landing-accent" />
              {badge}
            </span>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-landing-ink">{title}</h1>
            <p className="mt-1.5 text-sm text-landing-ink-soft">{subtitle}</p>

            <div className="mt-6">{children}</div>
          </div>
        </main>

        {footer && <div className="mx-auto w-full max-w-md px-6 pb-12 text-center text-xs text-landing-ink-soft">{footer}</div>}
      </div>
    </div>
  );
}
