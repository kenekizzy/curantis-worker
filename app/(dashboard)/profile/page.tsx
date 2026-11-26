'use client';

import { ProfileForm } from '@/features/profile/components/profile-form';
import { ProfilePreview } from '@/features/profile/components/profile-preview';
import { VerificationStatusCard } from '@/features/verification/components/verification-status-card';
import { VerificationProgress } from '@/features/verification/components/verification-progress';
import { CredentialList } from '@/features/verification/components/credential-list';
import { IdentityVerificationCard } from '@/features/verification/components/identity-verification-card';
import { StudentVerificationCard } from '@/features/verification/components/student-verification-card';
import { useAuthStore } from '@/stores/auth.store';

export default function ProfilePage() {
  const isWorker = useAuthStore((s) => s.isWorker);
  const isStudent = useAuthStore((s) => s.isStudent);

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-landing-ink">Profile &amp; Verification Settings</h1>
        <p className="mt-1 text-sm text-landing-ink-soft">
          Update your personal information, hourly rate, coverage location, and upload verification credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        {/* Main Left Column: Profile Form & Verification Cards */}
        <div className="space-y-6">
          <ProfileForm />

          {/* Verification Cards */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-landing-ink">Verification Credentials</h2>
            <IdentityVerificationCard />
            {isStudent && <StudentVerificationCard />}
            {isWorker && <CredentialList />}
          </div>
        </div>

        {/* Right Sticky Sidebar: Verification Progress & Live Client Preview */}
        <div className="space-y-6">
          <VerificationStatusCard />
          <VerificationProgress />
          <ProfilePreview />
        </div>
      </div>
    </div>
  );
}
