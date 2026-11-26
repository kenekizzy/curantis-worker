import { JobFeedList } from '@/features/jobs/components/job-feed-list';

export default function JobsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-landing-ink">Job Requests Feed</h1>
        <p className="mt-1 text-sm text-landing-ink-soft">
          Incoming booking requests from clients seeking healthcare services. Review details and accept or decline requests.
        </p>
      </div>

      <JobFeedList />
    </div>
  );
}
