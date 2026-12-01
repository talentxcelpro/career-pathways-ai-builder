import type { SupabaseClient } from '@supabase/supabase-js';

export function extractResumeStorageRef(
  urlOrPath: string | null | undefined,
  defaultBucket: 'resumes' | 'cv-files' | 'documents' = 'resumes'
): { bucket: string; path: string } | null {
  if (!urlOrPath) return null;
  const trimmed = urlOrPath.trim();
  if (!trimmed) return null;

  const match = trimmed.match(/\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+?)(?:\?.*)?$/i);
  if (match) {
    return { bucket: match[1], path: decodeURIComponent(match[2]) };
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return null; // External non-Supabase URL
  }
  return { bucket: defaultBucket, path: trimmed.replace(/^\/+/, '') };
}

export async function getResumeSignedUrl(
  supabase: SupabaseClient,
  urlOrPath: string | null | undefined,
  expiresInSeconds = 300,
  defaultBucket: 'resumes' | 'cv-files' | 'documents' = 'resumes'
): Promise<string | null> {
  const ref = extractResumeStorageRef(urlOrPath, defaultBucket);
  if (!ref) return urlOrPath || null;

  const { data, error } = await supabase.storage
    .from(ref.bucket)
    .createSignedUrl(ref.path, expiresInSeconds);

  if (error || !data?.signedUrl) {
    return null;
  }
  return data.signedUrl;
}
