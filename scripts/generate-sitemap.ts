import { writeFileSync, readFileSync, existsSync, mkdirSync, readdirSync, unlinkSync } from 'fs';
import { resolve } from 'path';
import { createHash } from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { PRODUCTION_ORIGIN } from '../src/config/seo';
import { formatCanonicalUrl } from '../src/config/domainArchitecture';
import { isJobLive } from '../src/lib/seo/isJobLive';
import { COMPANY_HUB_INDEX_THRESHOLD, countLiveJobsForCompanyHub } from '../src/lib/seo/companyHubAliases';
import { CANDIDATE_SERVICES, EMPLOYER_SERVICES, INDUSTRY_HUBS, RESOURCE_HUBS } from '../src/config/publicIA';
import { coursesDatabase } from '../src/data/coursesData';
import { CONTENT_DATA } from './contentRegistryData';
import { INDIAN_INSTITUTIONS_CATALOG } from '../src/data/indianInstitutionsCatalog';
import { SEED_PROGRAMS, SEED_SCHOLARSHIPS } from '../src/services/globalEducationService';
import { CANONICAL_ROLES, CANONICAL_CITIES } from '../src/lib/seo/pseoTaxonomy';
import { CAREER_TRANSITIONS_CATALOG } from '../src/data/careerPathwaysCatalog';
import {
  PROGRAMMATIC_INDUSTRIES,
  PROGRAMMATIC_CAREER_LEVELS,
  PROGRAMMATIC_TOP_ROLES,
  PROGRAMMATIC_TOP_CITIES,
} from '../src/config/programmaticJobsTaxonomy';
import { COMPANY_RECRUITMENT_CATALOG } from '../src/config/companyRecruitmentCatalog';
import { POPULAR_CTC_LPA_TIERS } from '../src/lib/seo/ctcCalculator';

const SUPABASE_URL = process.env.TX_SUPABASE_URL || 'https://dthlgsnakhoftinssokm.supabase.co';
const SUPABASE_KEY = process.env.TX_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0aGxnc25ha2hvZnRpbnNzb2ttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA4NTMyODksImV4cCI6MjA2NjQyOTI4OX0.PLs-kisnVaPMd6NvO-jL15Qwi0jpheplnCAuFnVYarc';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

interface SitemapEntry {
  path: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: string;
  lastmod?: string;
}

const BASE_PAGES: SitemapEntry[] = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/colleges', changefreq: 'daily', priority: '0.9' },
  { path: '/colleges/global-programs', changefreq: 'daily', priority: '0.9' },
  { path: '/colleges/scholarships', changefreq: 'daily', priority: '0.9' },
  { path: '/colleges/career-pathway', changefreq: 'daily', priority: '0.9' },
  { path: '/learning', changefreq: 'daily', priority: '0.9' },
  { path: '/jobs', changefreq: 'daily', priority: '1.0' },
  { path: '/hire', changefreq: 'daily', priority: '0.9' },
  { path: '/rankings', changefreq: 'daily', priority: '0.9' },
  { path: '/uae', changefreq: 'daily', priority: '0.9' },
  { path: '/uk', changefreq: 'daily', priority: '0.9' },
  { path: '/usa', changefreq: 'daily', priority: '0.9' },
  { path: '/europe', changefreq: 'daily', priority: '0.9' },
  { path: '/world', changefreq: 'daily', priority: '0.9' },
  { path: '/passport', changefreq: 'weekly', priority: '0.8' },
  { path: '/companies', changefreq: 'daily', priority: '0.8' },
  { path: '/network', changefreq: 'daily', priority: '0.8' },
  { path: '/services', changefreq: 'weekly', priority: '0.8' },
  { path: '/employer', changefreq: 'weekly', priority: '0.8' },
  { path: '/resume', changefreq: 'daily', priority: '0.9' },
  { path: '/resume/ats-check', changefreq: 'daily', priority: '0.9' },
  { path: '/resume/cover-letter', changefreq: 'daily', priority: '0.9' },
  { path: '/resume/interview-prep', changefreq: 'daily', priority: '0.9' },
  { path: '/mcp', changefreq: 'daily', priority: '0.9' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.5' },
  { path: '/faq', changefreq: 'monthly', priority: '0.5' },
  { path: '/terms', changefreq: 'monthly', priority: '0.3' },
  { path: '/privacypolicy', changefreq: 'monthly', priority: '0.3' },
];

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}

function canonicalSitemapLoc(entry: SitemapEntry, originOverride?: string): string {
  const normalizedPath = entry.path === '/' ? '/' : entry.path.replace(/\/+$/, '');
  // Product subdomain homepages remain canonical to that universe; routed pages
  // follow the centralized apex canonical policy in domainArchitecture.ts.
  return normalizedPath === '/'
    ? `${originOverride || PRODUCTION_ORIGIN}/`
    : formatCanonicalUrl(normalizedPath);
}

function buildUrlSetXml(entries: SitemapEntry[], originOverride?: string): string {
  const urlNodes = entries.map((entry) => {
    const loc = canonicalSitemapLoc(entry, originOverride);
    const lines = [
      '  <url>',
      `    <loc>${escapeXml(loc)}</loc>`,
    ];
    if (entry.lastmod) {
      lines.push(`    <lastmod>${entry.lastmod}</lastmod>`);
    }
    lines.push(
      entry.changefreq ? `    <changefreq>${entry.changefreq}</changefreq>` : '    <changefreq>weekly</changefreq>',
      entry.priority ? `    <priority>${entry.priority}</priority>` : '    <priority>0.7</priority>',
      '  </url>'
    );
    return lines.join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urlNodes,
    '</urlset>',
    '',
  ].join('\n');
}

function buildSitemapIndexXml(sitemapFiles: { filename: string; count: number }[]): string {
  const sitemapNodes = sitemapFiles.map(({ filename }) => [
    '  <sitemap>',
    `    <loc>${PRODUCTION_ORIGIN}/${filename}</loc>`,
    '  </sitemap>',
  ].join('\n'));

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapNodes,
    '</sitemapindex>',
    '',
  ].join('\n');
}

function safeWriteFile(filePath: string, content: string, retries = 5) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      writeFileSync(filePath, content, 'utf-8');
      return;
    } catch (err) {
      if (attempt === retries) throw err;
      const end = Date.now() + 100 * attempt;
      while (Date.now() < end) {}
    }
  }
}

export async function generateProductionSitemaps() {
  console.log('Generating TalentXcel XML sitemaps from configured public routes...');
  const publicDir = resolve(process.cwd(), 'public');
  if (!existsSync(publicDir)) mkdirSync(publicDir, { recursive: true });

  // Clean up old obsolete sitemap XML files
  console.log('🧹 Purging obsolete matrix sitemap files from public/ ...');
  const existingFiles = readdirSync(publicDir);
  for (const f of existingFiles) {
    if (f.startsWith('sitemap-') && f.endsWith('.xml')) {
      try {
        unlinkSync(resolve(publicDir, f));
      } catch (e) {}
    }
  }

  const globalSeenLocs = new Set<string>();

  const deduplicate = (list: SitemapEntry[]): SitemapEntry[] => {
    const localSeen = new Set<string>();
    const out: SitemapEntry[] = [];
    for (const item of list) {
      const normalized = item.path.replace(/\/+$/, '') || '/';
      if (!localSeen.has(normalized)) {
        localSeen.add(normalized);
        out.push({ ...item, path: normalized });
      }
    }
    return out;
  };

  // 1. Base Static Pages (30 core pages)
  const baseEntries = deduplicate(BASE_PAGES);

  let activeJobEntriesList: SitemapEntry[] = [
    { path: '/jobs', changefreq: 'daily', priority: '1.0' },
  ];
  const liveJobsForHubGate: any[] = [];
  try {
    // Fetch redirect source slugs so old/deduped slugs are excluded from sitemap
    const redirectFromSlugs = new Set<string>();
    try {
      let rPage = 0;
      while (true) {
        const { data: rChunk, error: rErr } = await supabase
          .from('job_slug_redirects')
          .select('from_slug')
          .range(rPage * 1000, rPage * 1000 + 999);
        if (rErr || !rChunk || rChunk.length === 0) break;
        rChunk.forEach((r: any) => r.from_slug && redirectFromSlugs.add(r.from_slug));
        if (rChunk.length < 1000) break;
        rPage++;
      }
    } catch {}

    let allDbJobs: any[] = [];
    let page = 0;
    const pageSize = 1000;
    let hasMore = true;
    const selectColsWithContentUpdated = 'id, seo_slug, title, company_name, location, external_url, apply_url, is_active, is_test, listing_verified, job_status, status, posted_at, created_at, expires_at, application_deadline, content_updated_at';
    const selectColsFallback = 'id, seo_slug, title, company_name, location, external_url, apply_url, is_active, job_status, status, posted_at, created_at, expires_at, application_deadline';
    let useFallbackCols = false;

    while (hasMore) {
      const from = page * pageSize;
      const to = from + pageSize - 1;
      let { data: chunk, error } = await supabase
        .from('jobs')
        .select(useFallbackCols ? selectColsFallback : selectColsWithContentUpdated)
        .eq('is_active', true)
        .range(from, to);

      if (error && !useFallbackCols && (error.message?.includes('content_updated_at') || error.message?.includes('listing_verified'))) {
        useFallbackCols = true;
        const retry = await supabase
          .from('jobs')
          .select(selectColsFallback)
          .eq('is_active', true)
          .range(from, to);
        chunk = retry.data;
        error = retry.error;
      }

      if (error) {
        throw new Error(`Supabase jobs query failed during sitemap generation: ${error.message}`);
      }
      if (!chunk || chunk.length === 0) {
        hasMore = false;
      } else {
        allDbJobs.push(...chunk);
        if (chunk.length < pageSize) {
          hasMore = false;
        } else {
          page++;
        }
      }
    }

    const seenFingerprints = new Set<string>();

    if (allDbJobs.length > 0) {
      allDbJobs.forEach(j => {
        const slug = j.seo_slug || j.id;
        if (!slug || slug === 'senior-devops-architect-acme-corp-bengaluru' || slug.includes('acme')) return;
        if (redirectFromSlugs.has(slug)) return;
        if (!isJobLive(j)) return;

        const fp = createHash('md5')
          .update(`${(j.title || '').toLowerCase()}|${(j.company_name || '').toLowerCase()}|${(j.location || '').toLowerCase()}|${j.external_url || j.apply_url || ''}`)
          .digest('hex');
        if (seenFingerprints.has(fp)) return;
        seenFingerprints.add(fp);

        liveJobsForHubGate.push(j);
        const locLower = (j.location || '').toLowerCase();
        const isIndiaJob =
          /india|bengaluru|bangalore|mumbai|delhi|hyderabad|pune|chennai|noida|gurgaon|gurugram|kolkata|ahmedabad|jaipur|lucknow|chandigarh|kochi|indore|bhopal|nagpur|varanasi|trichy|salem|calicut|patiala|belgaum|coimbatore|surat|vadodara|jamshedpur|raipur|nashik|mangalore|thrissur|ranchi|patna|guwahati|visakhapatnam/.test(
            locLower
          ) || /-india(-|$)/.test(slug.toLowerCase());
        activeJobEntriesList.push({
          path: `/jobs/${slug}`,
          changefreq: isIndiaJob ? 'daily' : 'weekly',
          priority: isIndiaJob ? '1.0' : '0.6',
          lastmod: (j.content_updated_at || j.posted_at || j.created_at || '').split('T')[0] || undefined
        });
      });
      // Prioritize India jobs FIRST (then newest lastmod) so Googlebot spends crawl budget on winning inventory first
      activeJobEntriesList.sort((a, b) => {
        const pDiff = Number(b.priority || '0') - Number(a.priority || '0');
        if (pDiff !== 0) return pDiff;
        return (b.lastmod || '').localeCompare(a.lastmod || '');
      });
    }

    // International hub URLs are only included when >= 10 live jobs match their location
    const internationalHubChecks: { slug: string; cityToken: string }[] = [
      { slug: 'data-analyst-dubai-uae', cityToken: 'dubai' },
      { slug: 'software-engineer-abu-dhabi-uae', cityToken: 'abu dhabi' },
      { slug: 'cloud-engineer-riyadh-saudi-arabia', cityToken: 'riyadh' },
    ];
    internationalHubChecks.forEach(({ slug, cityToken }) => {
      const matchingLive = liveJobsForHubGate.filter(j => (j.location || '').toLowerCase().includes(cityToken)).length;
      if (matchingLive >= 10) {
        activeJobEntriesList.push({
          path: `/jobs/${slug}`,
          changefreq: 'daily',
          priority: '0.9'
        });
      }
    });

    console.log(`✓ Fetched ${allDbJobs.length} active DB rows -> ${liveJobsForHubGate.length} live unique-fingerprint jobs for sitemap-jobs.xml`);
  } catch (e) {
    console.error('Error fetching active jobs for sitemap:', e);
    throw e;
  }
  const activeJobEntries = deduplicate(activeJobEntriesList);

  // 2B. Dynamic Programmatic Industry, Career-Level & Role+City Hubs (> 0 live jobs only)
  const todayIso = new Date().toISOString().split('T')[0];
  const industryEntriesList: SitemapEntry[] = [];
  const matchesIndustry = (job: any, keywords: string[]) => {
    const hay = `${job.title || ''} ${job.industry || ''} ${job.category || ''}`.toLowerCase();
    return keywords.some((kw) => hay.includes(kw.trim().toLowerCase()));
  };
  const matchesLevel = (job: any, lvl: typeof PROGRAMMATIC_CAREER_LEVELS[number]) => {
    const hay = `${job.title || ''} ${job.experience_level || ''} ${job.employment_type || ''}`.toLowerCase();
    if (lvl.experienceKeywords.some((k) => hay.includes(k))) return true;
    if (typeof job.min_experience === 'number' && job.min_experience >= lvl.minExp && job.min_experience <= lvl.maxExp) return true;
    return false;
  };
  for (const ind of PROGRAMMATIC_INDUSTRIES) {
    const indJobs = liveJobsForHubGate.filter((j) => matchesIndustry(j, ind.keywords));
    if (indJobs.length > 0) {
      industryEntriesList.push({ path: `/jobs/industry/${ind.slug}`, changefreq: 'daily', priority: '0.85', lastmod: todayIso });
      for (const lvl of PROGRAMMATIC_CAREER_LEVELS) {
        if (indJobs.some((j) => matchesLevel(j, lvl))) {
          industryEntriesList.push({ path: `/jobs/${ind.slug}/${lvl.slug}`, changefreq: 'daily', priority: '0.8', lastmod: todayIso });
        }
      }
    }
  }
  for (const lvl of PROGRAMMATIC_CAREER_LEVELS) {
    if (liveJobsForHubGate.some((j) => matchesLevel(j, lvl))) {
      industryEntriesList.push({ path: `/jobs/level/${lvl.slug}`, changefreq: 'daily', priority: '0.85', lastmod: todayIso });
    }
  }
  for (const r of PROGRAMMATIC_TOP_ROLES) {
    for (const c of PROGRAMMATIC_TOP_CITIES) {
      const roleTerm = r.name.toLowerCase();
      const hasMatch = liveJobsForHubGate.some((j) => {
        const t = (j.title || '').toLowerCase();
        const loc = (j.location || '').toLowerCase();
        return t.includes(roleTerm) && c.aliases.some((a) => loc.includes(a));
      });
      if (hasMatch) {
        industryEntriesList.push({ path: `/jobs/${r.slug}-in-${c.slug}`, changefreq: 'daily', priority: '0.8', lastmod: todayIso });
      }
    }
  }
  const industryEntries = deduplicate(industryEntriesList);

  // 3. Fetch Verified Indian Colleges (10,250 primary dossiers only, NO sub-tab facets)
  let allColleges: any[] = [];
  try {
    const { data: dbColleges } = await supabase
      .from('colleges')
      .select('slug, state, city')
      .limit(12000);
    if (dbColleges && dbColleges.length > 0) {
      allColleges = dbColleges;
    }
  } catch (e) {}

  if (allColleges.length === 0) {
    allColleges = INDIAN_INSTITUTIONS_CATALOG
      .filter((c: any) => c.accreditation?.nirfRank || c.nirfRank2024 || c.accreditation?.isInstituteOfEminence || c.isIndexable)
      .map((c: any) => ({
        slug: c.slug,
        state: c.state,
        city: c.city
      }));
  }

  const collegeOverview: SitemapEntry[] = [
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/colleges', changefreq: 'daily', priority: '1.0' },
  ];
  allColleges.forEach(c => {
    if (!c.slug) return;
    collegeOverview.push({ path: `/colleges/${c.slug}`, changefreq: 'weekly', priority: '0.8' });
  });
  const collegeOverviewEntries = deduplicate(collegeOverview);

  // 4. Career Pathways (85 canonical roles)
  const pathwayEntries = deduplicate([
    ...CANONICAL_ROLES.map(r => ({
      path: `/colleges/career-pathway/${r}`,
      changefreq: 'daily' as const,
      priority: '0.85',
    })),
    ...CAREER_TRANSITIONS_CATALOG.map(t => ({
      path: `/career-pathway/${t.id}`,
      changefreq: 'daily' as const,
      priority: '0.85',
    })),
  ]);

  // 6. Posts & Articles (Verified editorial & community data)
  let postEntriesList: SitemapEntry[] = [];
  try {
    const { data: posts } = await supabase.from('posts').select('id, created_at').limit(1000);
    if (posts) {
      posts.forEach(p => {
        postEntriesList.push({
          path: `/posts/${p.id}`,
          changefreq: 'weekly',
          priority: '0.7',
          lastmod: (p.created_at || '').split('T')[0] || undefined
        });
      });
    }
  } catch (e) {}
  if (postEntriesList.length === 0) {
    postEntriesList.push({
      path: '/posts',
      changefreq: 'weekly',
      priority: '0.7'
    });
  }
  const postEntries = deduplicate(postEntriesList);

  // 7. Verified Company Profiles (All 15 verified enterprises + other candidate companies with live jobs >= 10)
  const VERIFIED_ENTERPRISE_SLUGS = new Set([
    'ntpc', 'hdfc-bank', 'tata-steel', 'steel-authority-of-india',
    'jindal-steel-power', 'bajaj-auto', 'hcl-technologies', 'bharat-coking-coal-limited',
    'raymond', 'zomato', 'ibs-software', 'talentxcel', 'talentxcel-services',
    'chatr-chat', 'savantis-solutions'
  ]);
  const CANDIDATE_COMPANY_SLUGS = [
    'hdfc-bank', 'tata-steel', 'ntpc', 'hal', 'jindal-steel', 'l-and-t', 'bhel',
    'steel-authority-of-india', 'jindal-steel-power', 'bajaj-auto', 'hcl-technologies',
    'south-indian-bank', 'zomato', 'bharat-coking-coal-limited', 'tata-power',
    'raymond', 'karnataka-bank', 'ibs-software', 'talentxcel', 'talentxcel-services',
    'chatr-chat', 'savantis-solutions'
  ];
  const companyEntries = deduplicate([
    ...CANDIDATE_COMPANY_SLUGS
      .filter((slug) => VERIFIED_ENTERPRISE_SLUGS.has(slug) || countLiveJobsForCompanyHub(slug, liveJobsForHubGate) >= COMPANY_HUB_INDEX_THRESHOLD)
      .map((slug) => ({
        path: `/company/${slug}`,
        changefreq: 'daily' as const,
        priority: '1.0',
      })),
    ...Object.keys(COMPANY_RECRUITMENT_CATALOG).map((slug) => ({
      path: `/company/${slug}/careers-2026`,
      changefreq: 'daily' as const,
      priority: '1.0',
      lastmod: todayIso,
    })),
  ]);

  const utilityEntries = deduplicate([
    { path: '/salary/ctc-to-in-hand-calculator', changefreq: 'weekly' as const, priority: '0.95', lastmod: todayIso },
    { path: '/tools/ats-checker', changefreq: 'weekly' as const, priority: '0.95', lastmod: todayIso },
    { path: '/resume/templates', changefreq: 'weekly' as const, priority: '0.9', lastmod: todayIso },
    { path: '/resume/ats-check', changefreq: 'weekly' as const, priority: '0.9', lastmod: todayIso },
    ...POPULAR_CTC_LPA_TIERS.map((tier) => ({
      path: `/salary/${tier}-lpa-in-hand-salary`,
      changefreq: 'monthly' as const,
      priority: '0.9',
      lastmod: todayIso,
    })),
  ]);

  // 7B. Verified Location Hubs (Only 60 Indian Cities with >= 10 unexpired jobs)
  const ELIGIBLE_CITY_SLUGS = [
    'bhopal', 'jaipur', 'chandigarh', 'pune', 'coimbatore', 'mumbai', 'bhubaneswar',
    'noida', 'kolkata', 'indore', 'surat', 'chennai', 'kochi', 'hyderabad', 'patna',
    'delhi', 'bangalore', 'gurugram', 'bilaspur', 'nagpur', 'dhanbad', 'jamshedpur',
    'aurangabad', 'amravati', 'kanpur', 'vadodara', 'nashik', 'kota', 'jammu', 'guwahati',
    'hubli', 'dehradun', 'srinagar', 'mysuru', 'solapur', 'kolhapur', 'gwalior', 'jabalpur',
    'jodhpur', 'udaipur', 'haridwar', 'calicut', 'ranchi', 'aligarh', 'raipur', 'mangalore',
    'belgaum', 'tiruchirappalli', 'salem', 'moradabad', 'thrissur', 'kollam', 'warangal',
    'guntur', 'vellore', 'vijayawada', 'ahmedabad', 'varanasi', 'lucknow'
  ];
  const locationEntries = deduplicate(
    ELIGIBLE_CITY_SLUGS.map((slug) => ({
      path: `/locations/${slug}`,
      changefreq: 'daily' as const,
      priority: '0.9',
    }))
  );

  // 7C. Verified Combinatorial pSEO Hubs (from mv_eligible_seo_hubs >= 5 unexpired jobs)
  let comboEntriesList: SitemapEntry[] = [];
  try {
    const { data: dbCombos } = await supabase
      .from('mv_eligible_seo_hubs')
      .select('hub_type, hub_slug, last_modified_at')
      .neq('hub_type', 'city');
    if (dbCombos && dbCombos.length > 0) {
      dbCombos.forEach((c) => {
        const pathPrefix = c.hub_type === 'company_city' ? '/company/' : '/jobs/';
        comboEntriesList.push({
          path: `${pathPrefix}${c.hub_slug}`,
          changefreq: 'daily',
          priority: '0.85',
          lastmod: (c.last_modified_at || '').split('T')[0] || undefined
        });
      });
    }
  } catch (e) {
    console.warn('Could not query mv_eligible_seo_hubs directly, skipping dynamic combos');
  }
  const comboEntries = deduplicate(comboEntriesList);

  // 8. Verified Talent & Recruitment Services
  const serviceSlugs = ['ai-recruitment', 'staffing-recruitment', 'rpo', 'it-services', 'career-counseling', 'resume-optimization', 'talent-management', 'job-placement'];
  const serviceEntries = deduplicate([
    ...serviceSlugs.map(s => ({ path: `/services/${s}`, changefreq: 'weekly', priority: '0.85' })),
    ...CANDIDATE_SERVICES.map(s => ({ path: `/${s.slug}`, changefreq: 'weekly', priority: '0.8' })),
    ...EMPLOYER_SERVICES.map(s => ({ path: `/${s.slug}`, changefreq: 'weekly', priority: '0.8' })),
  ]);

  // Public bid-based leaderboards backed by current Claim #1 records.
  const rankingsEntries = deduplicate([
    { path: '/rankings', changefreq: 'daily', priority: '0.9' },
    { path: '/rankings/ai-products', changefreq: 'daily', priority: '0.8' },
    ...['global', 'emerging', 'india', 'usa', 'uae', 'uk', 'singapore'].map((scope) => ({
      path: `/rankings/ai-products/${scope}`,
      changefreq: 'daily' as const,
      priority: '0.7',
    })),
  ]);

  // 10. Verified Courses
  const learningEntries = deduplicate([
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/learning', changefreq: 'daily', priority: '1.0' },
    ...Object.keys(coursesDatabase || {}).map(cid => ({
      path: `/learning/course/${cid}`,
      changefreq: 'weekly' as const,
      priority: '0.8'
    }))
  ]);

  // Keep editorial detail pages out until their claims have supporting source records.
  const blogEntries = deduplicate([
    { path: '/blog', changefreq: 'weekly', priority: '0.6' },
  ]);

  // Keep news detail pages out until their claims have supporting source records.
  const newsEntries = deduplicate([
    { path: '/news', changefreq: 'weekly', priority: '0.6' },
  ]);

  // 13. Dedicated Subdomain Specific URL Clusters
  const resumeEntries = deduplicate([
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/resume', changefreq: 'daily', priority: '1.0' },
    { path: '/resume/ats-check', changefreq: 'daily', priority: '0.9' },
    { path: '/resume/cover-letter', changefreq: 'daily', priority: '0.9' },
    { path: '/resume/interview-prep', changefreq: 'daily', priority: '0.9' },
    { path: '/resume/templates', changefreq: 'weekly', priority: '0.8' },
    { path: '/tools/ats-checker', changefreq: 'daily', priority: '0.9' },
    { path: '/tools/resume-checker', changefreq: 'daily', priority: '0.9' },
    ...CANONICAL_ROLES.slice(0, 30).map((r) => ({
      path: `/resume/ats-check/${r}`,
      changefreq: 'weekly' as const,
      priority: '0.8',
    })),
    ...CANONICAL_ROLES.slice(0, 30).map((role) => ({
      path: `/resume/${role}/ats-keywords`,
      changefreq: 'daily' as const,
      priority: '0.9',
    })),
  ]);

  const salaryRoleEntries = CANONICAL_ROLES.map(role => ({
    path: `/salary/${role}-salary`,
    changefreq: 'daily' as const,
    priority: '0.85',
  }));

  const topCities = CANONICAL_CITIES.slice(0, 8);
  const salaryCityEntries: SitemapEntry[] = [];
  for (const role of CANONICAL_ROLES.slice(0, 20)) {
    for (const city of topCities) {
      salaryCityEntries.push({
        path: `/salary/${role}-salary-in-${city.slug}`,
        changefreq: 'daily' as const,
        priority: '0.8',
      });
    }
  }

  const salaryEntries = deduplicate([
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/salary', changefreq: 'daily', priority: '1.0' },
    { path: '/tools/salary-analyzer', changefreq: 'daily', priority: '0.9' },
    { path: '/tools/salary-benchmark-tool', changefreq: 'daily', priority: '0.9' },
    { path: '/salary/calculator', changefreq: 'daily', priority: '0.9' },
    { path: '/salary/tax-planning', changefreq: 'daily', priority: '0.9' },
    { path: '/salary/benchmark', changefreq: 'daily', priority: '0.9' },
    { path: '/salary/compensation', changefreq: 'daily', priority: '0.9' },
    { path: '/salary/negotiation', changefreq: 'daily', priority: '0.9' },
    { path: '/salary/wealth', changefreq: 'daily', priority: '0.9' },
    { path: '/salary/payslip', changefreq: 'daily', priority: '0.9' },
    { path: '/salary/employer', changefreq: 'daily', priority: '0.9' },
    ...salaryRoleEntries,
    ...salaryCityEntries,
  ]);

  const careersEntries = deduplicate([
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/career-map', changefreq: 'daily', priority: '1.0' },
    { path: '/ai-career-hub', changefreq: 'daily', priority: '0.9' },
    { path: '/career-intelligence', changefreq: 'daily', priority: '0.9' },
    { path: '/career-platform', changefreq: 'weekly', priority: '0.8' },
    { path: '/tools/career-pathfinder', changefreq: 'daily', priority: '0.9' },
    { path: '/tools/career-growth-score', changefreq: 'daily', priority: '0.9' },
    { path: '/tools/career-swot-analysis', changefreq: 'daily', priority: '0.9' },
    { path: '/tools/role-fit-evaluator', changefreq: 'daily', priority: '0.9' },
    { path: '/how-to-become/cloud-architect', changefreq: 'weekly', priority: '0.8' },
    { path: '/how-to-become/product-manager', changefreq: 'weekly', priority: '0.8' },
    ...CANONICAL_ROLES.map((role) => ({
      path: `/career-map/${role}`,
      changefreq: 'weekly' as const,
      priority: '0.85',
    })),
    ...CAREER_TRANSITIONS_CATALOG.map((t) => ({
      path: `/career-map/${t.id}`,
      changefreq: 'daily' as const,
      priority: '0.85',
    })),
  ]);

  const governmentEntries = deduplicate([
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/government-jobs', changefreq: 'daily', priority: '1.0' },
    { path: '/government-jobs/freshers', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/india', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/india/freshers', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/exams/upsc-2026', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/exams/ssc-cgl-2026', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/exams/ibps-po-2026', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/exams/rbi-grade-b', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/exams/gate-2026', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/exams/nda-cds', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/departments/railways', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/departments/banking', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/departments/defence', changefreq: 'daily', priority: '0.9' },
    { path: '/government-jobs/departments/civil-services', changefreq: 'daily', priority: '0.9' },
  ]);

  const employerEntries = deduplicate([
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/recruiters', changefreq: 'daily', priority: '1.0' },
    { path: '/companies', changefreq: 'daily', priority: '0.9' },
    { path: '/hire', changefreq: 'daily', priority: '0.9' },
    { path: '/staffing', changefreq: 'weekly', priority: '0.8' },
    { path: '/recruitment', changefreq: 'weekly', priority: '0.8' },
    { path: '/rpo', changefreq: 'weekly', priority: '0.8' },
  ]);

  const passportEntries = deduplicate([
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/passport', changefreq: 'weekly', priority: '1.0' },
    { path: '/pricing', changefreq: 'daily', priority: '0.95' },
    { path: '/verify', changefreq: 'daily', priority: '0.95' },
    { path: '/passport/section/skills', changefreq: 'weekly', priority: '0.9' },
    { path: '/passport/section/experience', changefreq: 'weekly', priority: '0.9' },
    { path: '/passport/section/credentials', changefreq: 'weekly', priority: '0.9' },
    { path: '/passport/section/verifications', changefreq: 'weekly', priority: '0.9' },
    { path: '/passport/section/achievements', changefreq: 'weekly', priority: '0.9' },
    { path: '/passport/enterprise', changefreq: 'weekly', priority: '0.85' },
    { path: '/passport/institutions', changefreq: 'weekly', priority: '0.85' },
    { path: '/passport/faq', changefreq: 'monthly', priority: '0.7' },
  ]);

  // Master segmented configuration array (All 10 Dedicated Production Domains + Supplemental Hubs)
  const sitemapConfig: { filename: string; entries: SitemapEntry[]; origin?: string }[] = [
    { filename: 'sitemap-base.xml', entries: baseEntries, origin: 'https://talentxcel.in' },
    { filename: 'sitemap-jobs.xml', entries: activeJobEntries, origin: 'https://talentxcel.in' },
    { filename: 'sitemap-learning.xml', entries: learningEntries, origin: 'https://learning.talentxcel.in' },
    { filename: 'sitemap-passport.xml', entries: passportEntries, origin: 'https://passport.talentxcel.in' },
    { filename: 'sitemap-government.xml', entries: governmentEntries, origin: 'https://government.talentxcel.in' },
    { filename: 'sitemap-employers.xml', entries: employerEntries, origin: 'https://employers.talentxcel.in' },
    { filename: 'sitemap-colleges.xml', entries: collegeOverviewEntries, origin: 'https://colleges.talentxcel.in' },
    { filename: 'sitemap-careers.xml', entries: careersEntries, origin: 'https://careers.talentxcel.in' },
    { filename: 'sitemap-salary.xml', entries: salaryEntries, origin: 'https://salary.talentxcel.in' },
    { filename: 'sitemap-resume.xml', entries: resumeEntries, origin: 'https://resume.talentxcel.in' },
    { filename: 'sitemap-career-paths.xml', entries: pathwayEntries, origin: 'https://careers.talentxcel.in' },
    { filename: 'sitemap-posts.xml', entries: postEntries, origin: 'https://talentxcel.in' },
    { filename: 'sitemap-blog.xml', entries: blogEntries, origin: 'https://talentxcel.in' },
    { filename: 'sitemap-news.xml', entries: newsEntries, origin: 'https://talentxcel.in' },
    { filename: 'sitemap-companies.xml', entries: companyEntries, origin: 'https://talentxcel.in' },
    { filename: 'sitemap-locations.xml', entries: locationEntries, origin: 'https://talentxcel.in' },
    { filename: 'sitemap-industries.xml', entries: industryEntries, origin: 'https://talentxcel.in' },
    { filename: 'sitemap-utilities.xml', entries: utilityEntries, origin: 'https://talentxcel.in' },
    ...(comboEntries.length > 0 ? [{ filename: 'sitemap-combos.xml', entries: comboEntries, origin: 'https://talentxcel.in' }] : []),
    { filename: 'sitemap-services.xml', entries: serviceEntries, origin: 'https://talentxcel.in' },
    { filename: 'sitemap-rankings.xml', entries: rankingsEntries, origin: 'https://talentxcel.in' },
  ];

  const SITEMAP_MAX_URLS = 25_000;
  const validSitemapsForIndex: { filename: string; count: number }[] = [];

  sitemapConfig.forEach(({ filename, entries, origin }) => {
    if (entries.length === 0) return;
    const uniqueEntries = deduplicate(entries).filter((entry) => !globalSeenLocs.has(canonicalSitemapLoc(entry, origin)));
        if (uniqueEntries.length === 0) {
      console.log(`↷ Skipped ${filename}: all URLs already appear in an earlier sitemap`);
      return;
    }

    // Google Search Console Quality Gate: Prune thin sitemaps with fewer than 10 URLs (e.g. sitemap-combos, sitemap-rankings)
    // EXCEPTION: sitemap-blog.xml and sitemap-news.xml are quarantined single-hub collections required by Blog_News_Separation invariant
    const THIN_SITEMAP_ALLOWLIST = new Set(['sitemap-blog.xml', 'sitemap-news.xml']);
    if (uniqueEntries.length < 10 && !THIN_SITEMAP_ALLOWLIST.has(filename)) {
      console.log(`↷ Pruned thin sitemap ${filename}: contains only ${uniqueEntries.length} URLs (< 10 quality threshold)`);
      const existingFile = resolve(publicDir, filename);
      if (existsSync(existingFile)) {
        try { unlinkSync(existingFile); } catch (_) {}
      }
      return;
    }

    if (uniqueEntries.length <= SITEMAP_MAX_URLS) {
      const xml = buildUrlSetXml(uniqueEntries, origin);
      writeFileSync(resolve(publicDir, filename), xml, 'utf-8');
      validSitemapsForIndex.push({ filename, count: uniqueEntries.length });
      uniqueEntries.forEach((entry) => globalSeenLocs.add(canonicalSitemapLoc(entry, origin)));
      console.log(`✓ Generated ${filename}: ${uniqueEntries.length.toLocaleString()} URLs (Origin: ${origin || PRODUCTION_ORIGIN})`);
    } else {
      // Automatic 50,000-URL Sharding Protocol Engine
      const totalShards = Math.ceil(uniqueEntries.length / SITEMAP_MAX_URLS);
      const nameWithoutExt = filename.replace(/\.xml$/, '');
      for (let i = 0; i < totalShards; i++) {
        const shardEntries = uniqueEntries.slice(i * SITEMAP_MAX_URLS, (i + 1) * SITEMAP_MAX_URLS);
        const shardFilename = `${nameWithoutExt}-${i + 1}.xml`;
        const xml = buildUrlSetXml(shardEntries, origin);
        writeFileSync(resolve(publicDir, shardFilename), xml, 'utf-8');
        validSitemapsForIndex.push({ filename: shardFilename, count: shardEntries.length });
        shardEntries.forEach((entry) => globalSeenLocs.add(canonicalSitemapLoc(entry, origin)));
        console.log(`✓ Generated Sharded Sitemap ${shardFilename}: ${shardEntries.length.toLocaleString()} URLs (Origin: ${origin || PRODUCTION_ORIGIN})`);
      }
    }
  });

  // Generate Master Index (sitemap.xml and sitemap-root.xml)
  const masterXml = buildSitemapIndexXml(validSitemapsForIndex);
  safeWriteFile(resolve(publicDir, 'sitemap.xml'), masterXml);
  safeWriteFile(resolve(publicDir, 'sitemap-root.xml'), masterXml);
  console.log(`\n✓ Master sitemap.xml & sitemap-root.xml generated with ${validSitemapsForIndex.length} segmented sitemaps!`);
  console.log(`Total URLs Published in Sitemaps: ${globalSeenLocs.size.toLocaleString()}`);

  const robotsSrc = resolve(publicDir, 'robots.txt');
  const robotsRoot = resolve(publicDir, 'robots-root.txt');
  if (existsSync(robotsSrc)) {
    const robotsContent = readFileSync(robotsSrc, 'utf-8');
    safeWriteFile(robotsRoot, robotsContent);
    console.log(`✓ Synchronized robots-root.txt`);
  }
}

export const generateSitemaps = generateProductionSitemaps;

if (process.argv[1] && process.argv[1].endsWith('generate-sitemap.ts')) {
  generateProductionSitemaps().catch(console.error);
}
