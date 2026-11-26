import type { ComponentType, SVGProps } from 'react';
import { IconHome, IconBriefcase, IconClipboard, IconWallet, IconCalendar, IconChat, IconUser } from '@/components/shared/icons';

export interface DashboardNavItem {
  href: string;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export const DASHBOARD_NAV_ITEMS: DashboardNavItem[] = [
  { href: '/dashboard', label: 'Overview', Icon: IconHome },
  { href: '/jobs', label: 'My Jobs', Icon: IconBriefcase },
  { href: '/bookings', label: 'Bookings', Icon: IconClipboard },
  { href: '/earnings', label: 'Earnings', Icon: IconWallet },
  { href: '/availability', label: 'Schedule', Icon: IconCalendar },
  { href: '/chat', label: 'Chat', Icon: IconChat },
  { href: '/profile', label: 'Profile', Icon: IconUser },
];
