'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { format } from 'date-fns';
import { useNotificationStore } from '@/stores/notification.store';
import { useProfileQuery } from '@/features/profile/hooks/use-profile';
import { DASHBOARD_NAV_ITEMS } from '../nav-items';
import { IconBell } from '@/components/shared/icons';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function Topbar() {
  const pathname = usePathname();
  const { data: profile } = useProfileQuery();
  const notifications = useNotificationStore((s) => s.notifications);

  const activeItem =
    DASHBOARD_NAV_ITEMS.find((item) => (item.href === '/dashboard' ? pathname === item.href : pathname.startsWith(item.href))) ??
    DASHBOARD_NAV_ITEMS[0];

  return (
    <header className="flex items-center justify-between border-b border-landing-border bg-landing-bg px-8 py-5">
      <div>
        <h1 className="text-lg font-semibold text-landing-ink">{activeItem?.label}</h1>
        <p className="text-xs text-landing-ink-soft">{format(new Date(), 'EEEE, d MMMM yyyy')}</p>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative flex h-9 w-9 items-center justify-center rounded-full text-landing-ink-soft hover:bg-landing-bg-alt hover:text-landing-ink">
          <IconBell className="h-4.5 w-4.5" />
          {notifications.length > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-landing-accent text-[10px] font-medium text-white">
              {notifications.length > 9 ? '9+' : notifications.length}
            </span>
          )}
        </button>
        <Link
          href="/profile"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-landing-accent/15 text-xs font-semibold text-landing-accent"
        >
          {profile?.fullName ? getInitials(profile.fullName) : '—'}
        </Link>
      </div>
    </header>
  );
}
