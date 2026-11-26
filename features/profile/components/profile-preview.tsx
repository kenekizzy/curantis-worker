'use client';

import { useProfileQuery } from '../hooks/use-profile';
import { IconMapPin, IconBriefcase, IconShield, IconGraduationCap, IconCheck, IconStar } from '@/components/shared/icons';

export function ProfilePreview() {
  const { data: profile } = useProfileQuery();
  if (!profile) return null;

  const isStudent = profile.role === 'HS';
  const RoleIcon = isStudent ? IconGraduationCap : IconBriefcase;
  const tags = [...(profile?.skills || []), ...(profile?.languages || [])];
  const isVerified = profile.verificationStatus === 'VERIFIED';

  return (
    <div className="overflow-hidden rounded-2xl border border-landing-border bg-white shadow-sm transition-all hover:shadow-md">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-landing-accent/15 via-landing-accent/5 to-transparent px-5 py-3 border-b border-landing-border/60">
        <span className="text-[10px] font-bold uppercase tracking-wider text-landing-accent">
          Client View Preview
        </span>
        <p className="text-[11px] text-landing-ink-soft">This is how your profile appears to clients when searching</p>
      </div>

      <div className="p-5">
        {/* Avatar & Main Info */}
        <div className="flex items-start gap-4">
          <div
            className="h-16 w-16 shrink-0 rounded-2xl border border-landing-border bg-landing-bg-alt bg-cover bg-center shadow-xs"
            style={profile.avatarUrl ? { backgroundImage: `url(${profile.avatarUrl})` } : undefined}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="truncate text-base font-bold text-landing-ink">
                {profile.fullName || 'Your Full Name'}
              </h3>
              {isVerified && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-300">
                  <IconCheck className="h-3 w-3" /> Verified
                </span>
              )}
            </div>

            <div className="mt-1 flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  isStudent ? 'bg-hs-100 text-hs-900 border border-hs-200' : 'bg-landing-accent/10 text-landing-accent border border-landing-accent/20'
                }`}
              >
                <RoleIcon className="h-3 w-3" />
                {isStudent ? 'Healthcare Student' : 'Healthcare Worker'}
              </span>
            </div>

            <p className="mt-2 font-mono text-base font-bold text-landing-accent">
              ₦{profile.hourlyRate ? Number(profile.hourlyRate).toLocaleString() : '0'}{' '}
              <span className="text-xs font-normal text-landing-ink-soft">/ hr</span>
            </p>
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="mt-4 rounded-xl bg-landing-bg-alt/40 p-3 text-xs leading-relaxed text-landing-ink-soft border border-landing-border/50">
            &ldquo;{profile.bio}&rdquo;
          </p>
        )}

        {/* Metadata Badges */}
        <div className="mt-4 space-y-1.5 text-xs text-landing-ink-soft">
          {(profile.state || profile.lga) && (
            <p className="flex items-center gap-1.5 font-medium text-landing-ink">
              <IconMapPin className="h-3.5 w-3.5 text-landing-accent shrink-0" />
              {[profile.lga, profile.state].filter(Boolean).join(', ')}
            </p>
          )}

          {profile.yearsExperience != null && (
            <p className="flex items-center gap-1.5">
              <IconBriefcase className="h-3.5 w-3.5 text-landing-accent shrink-0" />
              {profile.yearsExperience} Year{profile.yearsExperience === 1 ? '' : 's'} Professional Experience
            </p>
          )}
        </div>

        {/* Skill Pills */}
        {tags.length > 0 && (
          <div className="mt-4 pt-3 border-t border-landing-border/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-landing-ink-soft mb-2 block">
              Skills &amp; Languages
            </span>
            <div className="flex flex-wrap gap-1.5">
              {tags.slice(0, 8).map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-landing-bg-alt/70 px-2.5 py-1 text-[11px] font-medium text-landing-ink border border-landing-border/50"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
