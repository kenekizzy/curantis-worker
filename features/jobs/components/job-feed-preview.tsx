'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useJobFeed, JobRequest } from '../hooks/use-job-feed';
import { JobRequestCard } from './job-request-card';

export function JobFeedPreview() {
  const router = useRouter();
  const { data, isLoading } = useJobFeed();
  const jobs: JobRequest[] = (data?.pages[0]?.data ?? []).slice(0, 3);

  if (isLoading) {
    return <div className="h-24 animate-pulse rounded-2xl border border-landing-border bg-white" />;
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-xs font-medium text-landing-ink-soft">Pending requests</p>
        <Link href="/jobs" className="text-xs font-medium text-landing-accent hover:text-landing-accent-strong">
          View all
        </Link>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-landing-border bg-white p-6 text-center text-sm text-landing-ink-soft">
          No pending requests right now.
        </div>
      ) : (
        jobs.map((job: JobRequest) => (
          <JobRequestCard key={job.id} job={job} onSelect={() => router.push('/jobs')} />
        ))
      )}
    </div>
  );
}
