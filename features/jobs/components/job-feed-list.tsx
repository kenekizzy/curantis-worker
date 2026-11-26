'use client';

import { useJobFeed, JobRequest } from '../hooks/use-job-feed';
import { JobRequestCard } from './job-request-card';
import { JobDetailDrawer } from './job-detail-drawer';
import { useJobFeedStore } from '@/stores/job-feed.store';

export function JobFeedList() {
  const { data, isLoading, fetchNextPage, hasNextPage } = useJobFeed();
  const selectedJobId = useJobFeedStore((s) => s.selectedJobId);
  const selectJob = useJobFeedStore((s) => s.selectJob);

  // Extract items from pages array safely
  const jobs: JobRequest[] = data?.pages.flatMap((page) => {
    if (Array.isArray(page?.items)) return page.items;
    if (Array.isArray(page)) return page;
    return [];
  }) ?? [];

  const selectedJob = jobs.find((j) => j?.id === selectedJobId) ?? null;

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl border border-landing-border bg-white" />
        ))}
      </div>
    );
  }

  if (selectedJob) {
    return <JobDetailDrawer job={selectedJob} onClose={() => selectJob(null)} />;
  }

  return (
    <div>
      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-landing-border bg-landing-bg-alt/20 p-10 text-center">
          <p className="text-sm font-bold text-landing-ink">No job requests available right now</p>
          <p className="mt-1 text-xs text-landing-ink-soft">
            New client requests matching your location and availability will show up here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <JobRequestCard key={job.id} job={job} onSelect={selectJob} />
          ))}
        </div>
      )}

      {hasNextPage && (
        <button
          type="button"
          onClick={() => fetchNextPage()}
          className="mt-4 w-full rounded-xl border border-landing-border bg-white py-3 text-xs font-bold text-landing-ink hover:bg-landing-bg-alt transition-colors"
        >
          Load More Requests
        </button>
      )}
    </div>
  );
}
