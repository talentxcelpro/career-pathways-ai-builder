/**
 * Authoritative TypeScript live-job check (matches SQL view `public.jobs_live`).
 * `expiry_date` is intentionally EXCLUDED per Decision 2 policy.
 */
export interface JobLiveCandidate {
  is_active?: boolean | null;
  is_test?: boolean | null;
  listing_verified?: boolean | null;
  job_status?: string | null;
  status?: string | null;
  expires_at?: string | null;
  application_deadline?: string | null;
}

export function isJobLive(job: JobLiveCandidate | null | undefined, nowMs: number = Date.now()): boolean {
  if (!job) return false;
  if (job.is_active !== true) return false;
  if (job.is_test === true) return false;

  const status = (job.status ?? '').trim().toLowerCase();
  if (status !== 'active') return false;

  if (job.expires_at) {
    const ts = new Date(job.expires_at).getTime();
    if (!Number.isNaN(ts) && ts <= nowMs) {
      return false;
    }
  }

  return true;
}
