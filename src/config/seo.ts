/**
 * Single source of truth for TalentXcel SEO.
 *
 * Primary indexable domain: https://talentxcel.in
 * talentxcel.net is a secondary/alias domain and must never be canonical.
 */

import { INDUSTRY_HUBS, RESOURCE_HUBS } from './publicIA';

export const PRODUCTION_ORIGIN = 'https://talentxcel.in';

export const SECONDARY_ORIGINS = ['https://talentxcel.net', 'https://www.talentxcel.net'];

export const SITE_NAME = 'TalentXcel';

export const DEFAULT_TITLE = 'TalentXcel – Verified Jobs, ATS Resume Builder & AI Hiring';

export const DEFAULT_DESCRIPTION =
  'Apply to verified jobs in 1 click, build an ATS-ready resume, and get AI career guidance. TalentXcel connects talent and employers from profile to placement.';

export const DEFAULT_OG_IMAGE = `${PRODUCTION_ORIGIN}/assets/og/talentxcel-og-default.png`;

export const OG_IMAGES = {
  default: `${PRODUCTION_ORIGIN}/assets/og/talentxcel-og-default.png`,
  jobs: `${PRODUCTION_ORIGIN}/assets/og/talentxcel-og-jobs.png`,
  passport: `${PRODUCTION_ORIGIN}/assets/og/talentxcel-og-passport.png`,
  salaries: `${PRODUCTION_ORIGIN}/assets/og/talentxcel-og-salaries.png`,
  colleges: `${PRODUCTION_ORIGIN}/assets/og/talentxcel-og-colleges.png`,
  resume: `${PRODUCTION_ORIGIN}/assets/og/talentxcel-og-resume.png`,
  article: `${PRODUCTION_ORIGIN}/assets/og/talentxcel-og-article.png`,
} as const;

/** Path prefixes that must never be indexed (private, auth, admin, app-internal). */
export const NOINDEX_PREFIXES = [
  '/auth',
  '/admin',
  '/company-os',
  '/dashboard',
  '/settings',
  '/onboarding',
  '/employer/dashboard',
  '/employer/settings',
  '/employer/private',
  '/employers/post-job',
  '/profile/edit',
  '/profile/settings',
  '/my-applications',
  '/jobs/apply',
  '/jobs/dashboard',
  '/jobs/my-applications',
  '/companies/admin',
  '/companies/settings',
  '/network/messages',
  '/network/notifications',
  '/network/settings',
  '/resume/user',
  '/resume/private',
  '/resume/edit',
  '/resume/build',
  '/resume-builder',
  '/resume/builder',
  '/resume/portfolio',
  '/resume/upload',
  '/upload',
  '/build',
  '/resume/my-resumes',
  '/resume/dashboard',
  '/tools/internal',
  '/tools/private',
  '/learning/my-courses',
  '/learning/my-progress',
  '/learning/progress',
  '/learning/dashboard',
  '/colleges/admin',
  '/colleges/private',
  '/careermap/private',
  '/careermap/user',
  '/careerpassport/user',
  '/careerpassport/private',
  '/marketplace/orders',
  '/marketplace/private',
  '/events/settings',
  '/events/private',
  '/career-dashboard',
  '/provider/dashboard',
  '/checkout',
  '/subscription',
  '/billing',
  '/account',
  '/diagnostics',
  '/debug',
  '/testing',
  '/launch',
  '/mobile-',
  '/realtime-demo',
  '/mobile-demo',
  '/access-control-test',
  '/talent',
  '/claim1/watch',
  '/directory/salaries-by-role',
];

export const QUALIFIED_LOCATION_SLUGS = new Set([
  'bangalore', 'bengaluru', 'hyderabad', 'pune', 'mumbai', 'delhi', 'gurugram', 'gurgaon',
  'noida', 'chennai', 'kolkata', 'ahmedabad', 'varanasi', 'lucknow', 'indore', 'bhopal',
  'patna', 'chandigarh', 'jaipur', 'coimbatore', 'visakhapatnam', 'nagpur', 'surat', 'kochi', 'bhubaneswar',
]);

export const QUALIFIED_SALARY_ROLES = new Set([
  'data-scientist',
  'ui-ux-designer',
  'data-analyst',
  'software-engineer',
  'product-manager',
]);

const NOINDEX_PATH_PATTERNS = [
  /^\/(?:blog|news)\/[^/]+\/?$/,
  /^\/salary\/(?!scenarios\/?$|negotiation\/?$|goals\/?$|skills-gap\/?$|jobs\/?$)[^/]+(?:\/[^/]+)?\/?$/,
  /^\/career-insights\/salary\/.+$/i,
  /^\/locations\/[^/]+\/?$/,
  /^\/compare\/[^/]+\/?$/,
  /^\/roles\/[^/]+\/?$/,
  /^\/jobs\/[^/]+\/[^/]+\/?$/,
];

/**
 * Public, indexable routes that exist in the router and render real content.
 * Keep this list in sync with src/navigation/* — it drives public/sitemap.xml.
 */
export interface IndexableRoute {
  path: string;
  changefreq?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority?: string;
}

export const INDEXABLE_ROUTES: IndexableRoute[] = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/network', changefreq: 'daily', priority: '1.0' },
  { path: '/jobs', changefreq: 'daily', priority: '0.9' },
  { path: '/reels', changefreq: 'daily', priority: '0.9' },
  { path: '/communities', changefreq: 'daily', priority: '0.8' },
  { path: '/recruiters', changefreq: 'daily', priority: '0.9' },
  { path: '/hire', changefreq: 'daily', priority: '0.9' },
  { path: '/colleges', changefreq: 'weekly', priority: '0.8' },
  { path: '/companies', changefreq: 'weekly', priority: '0.8' },
  { path: '/learning', changefreq: 'weekly', priority: '0.8' },
  { path: '/tools', changefreq: 'weekly', priority: '0.8' },
  { path: '/public-tools', changefreq: 'weekly', priority: '0.7' },
  { path: '/public/resume-builder', changefreq: 'weekly', priority: '0.8' },
  { path: '/public/jobs', changefreq: 'daily', priority: '0.7' },
  { path: '/public/companies', changefreq: 'weekly', priority: '0.6' },
  { path: '/public/interview-prep', changefreq: 'weekly', priority: '0.7' },
  { path: '/public/market-insights', changefreq: 'weekly', priority: '0.6' },
  { path: '/public/job-matcher', changefreq: 'weekly', priority: '0.7' },
  { path: '/resume-templates', changefreq: 'monthly', priority: '0.6' },
  { path: '/platform', changefreq: 'monthly', priority: '0.6' },
  { path: '/news', changefreq: 'weekly', priority: '0.6' },
  { path: '/blog', changefreq: 'weekly', priority: '0.6' },
  { path: '/about', changefreq: 'monthly', priority: '0.5' },
  { path: '/careers', changefreq: 'monthly', priority: '0.5' },
  { path: '/contact', changefreq: 'yearly', priority: '0.4' },
  { path: '/help', changefreq: 'monthly', priority: '0.4' },
  { path: '/security', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' },
  { path: '/privacypolicy', changefreq: 'yearly', priority: '0.3' },
  { path: '/company-info', changefreq: 'monthly', priority: '0.5' },

  // Claim #1 Rankings Leaderboards
  { path: '/rankings', changefreq: 'daily', priority: '1.0' },
  { path: '/rankings/ai-products', changefreq: 'daily', priority: '0.9' },
  { path: '/rankings/ai-products/global', changefreq: 'daily', priority: '0.9' },
  { path: '/rankings/ai-products/emerging', changefreq: 'daily', priority: '0.9' },
  { path: '/rankings/ai-products/india', changefreq: 'daily', priority: '0.9' },
  { path: '/rankings/ai-products/usa', changefreq: 'daily', priority: '0.9' },
  { path: '/rankings/ai-products/uae', changefreq: 'daily', priority: '0.9' },
  { path: '/rankings/ai-products/uk', changefreq: 'daily', priority: '0.9' },
  { path: '/rankings/ai-products/singapore', changefreq: 'daily', priority: '0.9' },

  // Candidate services
  { path: '/ai-career-coach', changefreq: 'weekly', priority: '0.8' },
  { path: '/job-matching', changefreq: 'weekly', priority: '0.8' },
  { path: '/reverse-job-search', changefreq: 'weekly', priority: '0.8' },
  { path: '/career-coaching', changefreq: 'monthly', priority: '0.7' },

  // Employer services
  { path: '/staffing', changefreq: 'monthly', priority: '0.8' },
  { path: '/recruitment', changefreq: 'monthly', priority: '0.8' },
  { path: '/rpo', changefreq: 'monthly', priority: '0.8' },
  { path: '/staff-augmentation', changefreq: 'monthly', priority: '0.8' },

  // Hubs
  { path: '/industries', changefreq: 'weekly', priority: '0.8' },
  ...INDUSTRY_HUBS.map((hub) => ({
    path: `/industries/${hub.slug}`,
    changefreq: 'weekly' as const,
    priority: '0.7',
  })),
  ...RESOURCE_HUBS.map((hub) => ({
    path: `/resources/${hub.slug}`,
    changefreq: 'monthly' as const,
    priority: '0.6',
  })),
];

/** True when a path should carry noindex. */
export const isNoindexPath = (pathname: string): boolean => {
  const normalized = (pathname || '').toLowerCase().replace(/\/+$/, '') || '/';
  const locMatch = normalized.match(/^\/locations\/([^/]+)$/i);
  if (locMatch) {
    return !QUALIFIED_LOCATION_SLUGS.has(locMatch[1].toLowerCase());
  }
  const salMatch = normalized.match(/^\/salary\/([^/]+)$/i);
  if (salMatch) {
    const slug = salMatch[1].toLowerCase();
    if (['scenarios', 'negotiation', 'goals', 'skills-gap', 'jobs'].includes(slug)) return false;
    return !QUALIFIED_SALARY_ROLES.has(slug);
  }
  return NOINDEX_PATH_PATTERNS.some((pattern) => pattern.test(normalized)) || NOINDEX_PREFIXES.some((prefix) => {
    if (normalized === prefix) return true;
    const prefixBoundary = prefix.endsWith('/') || prefix.endsWith('-') ? prefix : `${prefix}/`;
    return normalized.startsWith(prefixBoundary);
  });
};

/** Absolute production URL for an app path or absolute URL. */
export const absoluteUrl = (pathOrUrl = '/'): string => {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${PRODUCTION_ORIGIN}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
};

import { formatCanonicalUrl } from './domainArchitecture';

/**
 * Canonical URL for a path: dynamically maps to the authoritative product domain,
 * no query string, no hash, no trailing slash (except the homepage).
 */
export const canonicalFor = (pathOrUrl?: string): string => {
  return formatCanonicalUrl(pathOrUrl);
};

