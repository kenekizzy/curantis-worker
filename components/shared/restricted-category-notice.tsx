import { IconShield } from '@/components/shared/icons';

export function RestrictedCategoryNotice() {
  return (
    <p className="mt-2 flex items-start gap-1.5 text-xs text-landing-ink-soft">
      <IconShield className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      This category is restricted to licensed Healthcare Workers and isn&apos;t available to students.
    </p>
  );
}
