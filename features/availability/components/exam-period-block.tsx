'use client';

import { useAuthStore } from '@/stores/auth.store';
import { IconGraduationCap } from '@/components/shared/icons';

// Exam periods share the same block model as any other date block (the backend has no
// separate "type" field) — this is just a contextual nudge shown above the shared
// DateBlockPicker for students, not a second block form.
export function ExamPeriodBlock() {
  const isStudent = useAuthStore((s) => s.isStudent);
  if (!isStudent) return null;

  return (
    <div className="flex items-start gap-2.5 rounded-2xl border border-hs-600/30 bg-hs-100 p-4">
      <IconGraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-hs-900" />
      <div>
        <p className="text-xs font-medium text-hs-900">Exam period coming up?</p>
        <p className="mt-0.5 text-xs text-hs-900/80">
          Use the blocked dates below to cover your exam period — new requests won&rsquo;t reach you while it&rsquo;s active.
        </p>
      </div>
    </div>
  );
}
