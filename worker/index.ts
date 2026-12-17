import middleware from '../middleware';
import { populateEnv, toWebHandler } from './vercel-adapter';

import seoRender from '../api/seo-render';
import sitemaps from '../api/sitemaps';
import ogBot from '../api/og-bot';
import sitemapPassport from '../api/sitemap-passport';

import badge from '../api/badge';
import mcp from '../api/mcp';
import notifySearchEngines from '../api/notify-search-engines';
import jobsApply from '../api/jobs/apply';
import profileRecordActivity from '../api/profile/record-activity';
import seoIndexnow from '../api/seo/indexnow';
import growthReferral from '../api/growth/referral-attribution';
import growthScoreboard from '../api/growth/scoreboard';
import embedAsset from '../api/embed/asset';
import embedTelemetry from '../api/embed/telemetry';
import emailProcessQueue from '../api/email/process-queue';
import emailSend from '../api/email/send';
import emailSesWebhook from '../api/email/ses-webhook';
import emailUnsubscribe from '../api/email/unsubscribe';
import oauthAuthorize from '../api/oauth/authorize';
import oauthRegister from '../api/oauth/register';
import oauthToken from '../api/oauth/token';
import discoveryKnowledgeGraph from '../api/discovery/knowledge-graph';
import discoveryData from '../api/discovery/_data';
import discoverySaveGsc from '../api/discovery/_save-gsc';
import discoveryTriggerSync from '../api/discovery/_trigger-sync';
import claimConfirm from '../api/claim/_confirm';
import claimOptOut from '../api/claim/_opt-out';
import claimVerify from '../api/claim/_verify';
import udxAction from '../api/udx/_action';
import udxBenchmark from '../api/udx/_benchmark';
import udxHealth from '../api/udx/_health';
import udxOutcome from '../api/udx/_outcome';
import udxOverview from '../api/udx/_overview';
import udxResolve from '../api/udx/_resolve';

export interface Env {
  ASSETS: {
    fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  };
  [key: string]: unknown;
}

const BOT_UA =
  /facebookexternalhit|WhatsApp|Twitterbot|LinkedInBot|Slackbot|TelegramBot|Discordbot|Googlebot|Applebot|redditbot|Pinterest|bingbot|Baiduspider/i;

const CSP_DEFAULT =
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' data: https://checkout.razorpay.com https://cdn.jsdelivr.net https://www.googletagmanager.com https://www.google-analytics.com https://ssl.google-analytics.com https://accounts.google.com https://googleads.g.doubleclick.net https://pagead2.googlesyndication.com https://www.youtube.com https://youtube.com https://s.ytimg.com https://static.cloudflareinsights.com https://www.clarity.ms https://scripts.clarity.ms; style-src 'self' 'unsafe-inline' https: https://fonts.googleapis.com; font-src 'self' https: data: https://fonts.gstatic.com; img-src 'self' data: blob: https: https://checkout.razorpay.com https://images.unsplash.com https://auth.talentxcel.in https://talentxcel.in https://*.talentxcel.in https://dthlgsnakhoftinssokm.supabase.co https://www.google-analytics.com https://ssl.google-analytics.com https://lh3.googleusercontent.com https://i.ytimg.com https://yt3.ggpht.com; connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://lumberjack-cx.razorpay.com https://auth.talentxcel.in https://talentxcel.in https://*.talentxcel.in https://*.supabase.co https://dthlgsnakhoftinssokm.supabase.co wss://*.supabase.co wss://dthlgsnakhoftinssokm.supabase.co https://www.google-analytics.com https://ssl.google-analytics.com https://analytics.google.com https://api.openai.com wss://api.openai.com https://accounts.google.com https://www.googletagmanager.com https://fonts.googleapis.com https://fonts.gstatic.com https://images.unsplash.com https://lh3.googleusercontent.com https://*.google.com https://www.google.co.in https://googleads.g.doubleclick.net https://stats.g.doubleclick.net https://pagead2.googlesyndication.com https://www.youtube.com https://youtube.com https://cloudflareinsights.com https://static.cloudflareinsights.com https://*.clarity.ms https://c.bing.com; frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com https://www.youtube.com https://youtube.com https://www.youtube-nocookie.com https://accounts.google.com; object-src 'none'; base-uri 'self'; form-action 'self' https:; frame-ancestors 'self' https://*.google.com https://gemini.google.com https://*.googleusercontent.com; worker-src 'self' blob:; media-src 'self' data: blob: https: https://auth.talentxcel.in https://talentxcel.in https://*.talentxcel.in https://*.supabase.co https://dthlgsnakhoftinssokm.supabase.co; manifest-src 'self'";

const API_ROUTES: Record<string, (req: Request) => Promise<Response>> = {
  '/api/seo-render': seoRender,
  '/api/sitemaps': sitemaps,
  '/api/og-bot': ogBot,
  '/api/sitemap-passport': sitemapPassport,
  '/api/badge': toWebHandler(badge),
  '/api/mcp': toWebHandler(mcp),
  '/api/notify-search-engines': toWebHandler(notifySearchEngines),
  '/api/jobs/apply': toWebHandler(jobsApply),
  '/api/profile/record-activity': toWebHandler(profileRecordActivity),
  '/api/seo/indexnow': toWebHandler(seoIndexnow),
  '/api/growth/referral-attribution': toWebHandler(growthReferral),
  '/api/growth/scoreboard': toWebHandler(growthScoreboard),
  '/api/embed/asset': toWebHandler(embedAsset),
  '/api/embed/telemetry': toWebHandler(embedTelemetry),
  '/api/email/process-queue': toWebHandler(emailProcessQueue),
  '/api/email/send': toWebHandler(emailSend),
  '/api/email/ses-webhook': toWebHandler(emailSesWebhook),
  '/api/email/unsubscribe': toWebHandler(emailUnsubscribe),
  '/api/oauth/authorize': toWebHandler(oauthAuthorize),
  '/api/oauth/register': toWebHandler(oauthRegister),
  '/api/oauth/token': toWebHandler(oauthToken),
  '/oauth/authorize': toWebHandler(oauthAuthorize),
  '/oauth/register': toWebHandler(oauthRegister),
  '/oauth/token': toWebHandler(oauthToken),
  '/api/discovery/knowledge-graph': toWebHandler(discoveryKnowledgeGraph),
  '/api/discovery/data': toWebHandler(discoveryData),
  '/api/discovery/save-gsc': toWebHandler(discoverySaveGsc),
  '/api/discovery/trigger-sync': toWebHandler(discoveryTriggerSync),
  '/api/claim/confirm': toWebHandler(claimConfirm),
  '/api/claim/opt-out': toWebHandler(claimOptOut),
  '/api/claim/verify': toWebHandler(claimVerify),
  '/api/udx/action': toWebHandler(udxAction),
  '/api/udx/benchmark': toWebHandler(udxBenchmark),
  '/api/udx/intelligence/health': toWebHandler(udxHealth),
  '/api/udx/outcome': toWebHandler(udxOutcome),
  '/api/udx/intelligence/overview': toWebHandler(udxOverview),
  '/api/udx/resolve': toWebHandler(udxResolve),
};

const PUBLIC_SUBDOMAIN_ROOTS: Record<string, string> = {
  'jobs.talentxcel.in': '/jobs',
  'resume.talentxcel.in': '/resume',
  'salary.talentxcel.in': '/salary',
  'careers.talentxcel.in': '/career-map',
  'colleges.talentxcel.in': '/colleges',
  'learning.talentxcel.in': '/learning',
  'government.talentxcel.in': '/government-jobs',
  'passport.talentxcel.in': '/passport',
  'employers.talentxcel.in': '/recruiters',
  'employer.talentxcel.in': '/recruiters',
};

const PASSTHROUGH_SHARED_PREFIXES = /^\/(jobs|resume|salary|career-map|colleges|learning|government-jobs|passport|recruiters|services|company|companies|tools|network|auth|ats-check|talent-score)(\/|$)/i;

export function matchRedirect(url: URL): Response | null {
  const { pathname, search } = url;
  const hostname = url.hostname.toLowerCase();

  // Never redirect API, OAuth, assets, .well-known, or robots.txt
  if (
    hostname === 'auth.talentxcel.in' ||
    hostname === 'images.talentxcel.in' ||
    /^\/(api|oauth|assets|favicon\.ico|robots\.txt|\.well-known)(\/|$)/i.test(pathname)
  ) {
    return null;
  }

  // Exact legacy redirects (always single-hop to canonical apex)
  const exactRedirects: Record<string, { dest: string; status: number }> = {
    '/jobs/remote-us': { dest: 'https://talentxcel.in/jobs/software-engineer-remote-us', status: 301 },
    '/career-insights/salary/data-scientist-salary-in-hyderabad': { dest: 'https://talentxcel.in/salary/data-scientist', status: 301 },
    '/career-insights/salary/senior-staff-data-scientist-salary-in-hyderabad': { dest: 'https://talentxcel.in/salary/data-scientist', status: 301 },
    '/refer-and-earn': { dest: 'https://talentxcel.in/network?tab=refer-and-earn', status: 307 },
    '/referrals': { dest: 'https://talentxcel.in/network?tab=refer-and-earn', status: 307 },
    '/referral': { dest: 'https://talentxcel.in/network?tab=refer-and-earn', status: 307 },
    '/skills/c-plus-plus': { dest: 'https://talentxcel.in/career-insights', status: 301 },
    '/company/salesforce/jobs/data-engineer': { dest: 'https://talentxcel.in/career-insights', status: 301 },
    '/ai-career-operating-system': { dest: 'https://talentxcel.in/career-insights', status: 301 },
    '/career-operating-system': { dest: 'https://talentxcel.in/career-insights', status: 301 },
  };
  if (exactRedirects[pathname]) {
    return Response.redirect(exactRedirects[pathname].dest, exactRedirects[pathname].status);
  }

  // Subdomain consolidation: 100% single-hop 301 from all public SEO subdomains -> https://talentxcel.in
  if (hostname === 'www.talentxcel.in') {
    const destPath = pathname === '/employer' || pathname === '/employers' ? '/recruiters' : pathname;
    return Response.redirect(`https://talentxcel.in${destPath}${search}`, 301);
  }

  const rootTarget = PUBLIC_SUBDOMAIN_ROOTS[hostname];
  if (rootTarget) {
    // Explicit legacy exceptions
    if (hostname === 'salary.talentxcel.in' && pathname === '/careermap') {
      return Response.redirect(`https://talentxcel.in/career-map${search}`, 301);
    }
    if (hostname === 'resume.talentxcel.in' && pathname === '/ats-check') {
      return Response.redirect(`https://talentxcel.in/resume/ats-check${search}`, 301);
    }
    if (hostname === 'government.talentxcel.in' && (pathname === '/jobs' || pathname === '/government')) {
      return Response.redirect(`https://talentxcel.in/government-jobs${search}`, 301);
    }
    if (hostname === 'careers.talentxcel.in' && pathname === '/careers') {
      return Response.redirect(`https://talentxcel.in/career-map${search}`, 301);
    }
    if ((hostname === 'employers.talentxcel.in' || hostname === 'employer.talentxcel.in') && (pathname === '/employer' || pathname === '/employers')) {
      return Response.redirect(`https://talentxcel.in/recruiters${search}`, 301);
    }

    // Root of subdomain -> canonical subfolder root
    if (pathname === '/' || pathname === '') {
      return Response.redirect(`https://talentxcel.in${rootTarget}${search}`, 301);
    }

    // Avoid double-prefixing if path already starts with target or known shared apex prefix
    if (pathname === rootTarget || pathname.startsWith(`${rootTarget}/`) || PASSTHROUGH_SHARED_PREFIXES.test(pathname)) {
      return Response.redirect(`https://talentxcel.in${pathname}${search}`, 301);
    }

    // Bare slug on subdomain -> prefix with subfolder root (e.g. jobs.talentxcel.in/foo -> talentxcel.in/jobs/foo)
    return Response.redirect(`https://talentxcel.in${rootTarget}${pathname}${search}`, 301);
  }

  // Apex employer aliases
  if (hostname === 'talentxcel.in' && (pathname === '/employer' || pathname === '/employers')) {
    return Response.redirect(`https://talentxcel.in/recruiters${search}`, 301);
  }

  return null;
}

const SUBDOMAIN_SITEMAP_MAP: Record<string, string> = {
  'jobs.talentxcel.in': '/sitemap-jobs.xml',
  'learning.talentxcel.in': '/sitemap-learning.xml',
  'resume.talentxcel.in': '/sitemap-resume.xml',
  'careers.talentxcel.in': '/sitemap-careers.xml',
  'salary.talentxcel.in': '/sitemap-salary.xml',
  'colleges.talentxcel.in': '/sitemap-colleges.xml',
  'government.talentxcel.in': '/sitemap-government.xml',
  'employers.talentxcel.in': '/sitemap-employers.xml',
  'employer.talentxcel.in': '/sitemap-employers.xml',
};

const SUBDOMAIN_ROBOTS_MAP: Record<string, string> = {
  'jobs.talentxcel.in': '/robots-jobs.txt',
  'learning.talentxcel.in': '/robots-learning.txt',
  'resume.talentxcel.in': '/robots-resume.txt',
  'careers.talentxcel.in': '/robots-careers.txt',
  'salary.talentxcel.in': '/robots-salary.txt',
  'colleges.talentxcel.in': '/robots-colleges.txt',
  'government.talentxcel.in': '/robots-government.txt',
  'employers.talentxcel.in': '/robots-employers.txt',
  'employer.talentxcel.in': '/robots-employer-alias.txt',
  'passport.talentxcel.in': '/robots-passport.txt',
  'auth.talentxcel.in': '/robots-auth.txt',
};

const SUBDOMAIN_INDEX_MAP: Record<string, string> = {
  'salary.talentxcel.in': '/index-salary.html',
  'careers.talentxcel.in': '/index-careers.html',
  'resume.talentxcel.in': '/index-resume.html',
  'learning.talentxcel.in': '/index-learning.html',
  'colleges.talentxcel.in': '/index-colleges.html',
  'employers.talentxcel.in': '/index-employers.html',
  'government.talentxcel.in': '/index-government.html',
  'passport.talentxcel.in': '/index-passport.html',
};

function applyHeaders(res: Response, pathname: string): Response {
  const headers = new Headers(res.headers);
  if (!headers.has('Content-Security-Policy') && !pathname.startsWith('/api/') && !pathname.startsWith('/oauth/')) {
    headers.set('Content-Security-Policy', CSP_DEFAULT);
  }
  if (pathname.startsWith('/assets/')) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (/\.(?:png|jpg|jpeg|webp|avif|svg|ico|woff2?|ttf|mp3)$/i.test(pathname)) {
    headers.set('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400');
  } else if (/^\/(sitemap.*\.xml|robots.*\.txt)$/.test(pathname) && !headers.has('Cache-Control')) {
    headers.set('Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=3600');
  }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    populateEnv(env);
    const url = new URL(request.url);
    const { pathname, hostname } = url;

    // Short-circuit internal shell fetches from middleware
    if (request.headers.get('x-tx-edge-shell') === '1') {
      return env.ASSETS.fetch(new Request(`${url.origin}/index.html`, request));
    }

    // 1. Redirects
    const redir = matchRedirect(url);
    if (redir) return redir;

    // 2. Supabase Edge Function optimized sitemap proxies
    if (pathname === '/api/optimized-sitemap-index') {
      return fetch('https://dthlgsnakhoftinssokm.supabase.co/functions/v1/optimized-sitemap?type=index');
    }
    const optMatch = pathname.match(/^\/api\/optimized-sitemap-(.+)$/);
    if (optMatch) {
      return fetch(`https://dthlgsnakhoftinssokm.supabase.co/functions/v1/optimized-sitemap?type=paginated&page=${encodeURIComponent(optMatch[1])}`);
    }
    if (pathname === '/api/optimized-sitemap') {
      return fetch(`https://dthlgsnakhoftinssokm.supabase.co/functions/v1/optimized-sitemap${url.search}`);
    }

    // 3. Direct API / OAuth / Sitemap handlers
    if (pathname.startsWith('/sitemaps/')) {
      const shard = pathname.slice('/sitemaps/'.length);
      const rewriteUrl = new URL(request.url);
      rewriteUrl.pathname = '/api/sitemaps';
      rewriteUrl.searchParams.set('shard', shard);
      return sitemaps(new Request(rewriteUrl.toString(), request));
    }
    if (pathname === '/sitemap-passport.xml' || (pathname === '/sitemap.xml' && hostname === 'passport.talentxcel.in')) {
      return sitemapPassport(request);
    }
    if (pathname === '/sitemap-rankings.xml') {
      const rewriteUrl = new URL(request.url);
      rewriteUrl.pathname = '/api/seo-render';
      rewriteUrl.searchParams.set('path', 'sitemap-rankings.xml');
      return seoRender(new Request(rewriteUrl.toString(), request));
    }
    if (API_ROUTES[pathname]) {
      return API_ROUTES[pathname](request);
    }
    if (pathname.startsWith('/api/mcp/')) {
      return API_ROUTES['/api/mcp'](request);
    }

    // 4. .well-known rewrites
    if (pathname === '/.well-known/oauth-protected-resource') {
      return env.ASSETS.fetch(new Request(`${url.origin}/.well-known/oauth-protected-resource.json`, request));
    }
    if (pathname === '/.well-known/oauth-authorization-server') {
      return env.ASSETS.fetch(new Request(`${url.origin}/.well-known/oauth-authorization-server.json`, request));
    }
    if (pathname === '/.well-known/openid-configuration') {
      return env.ASSETS.fetch(new Request(`${url.origin}/.well-known/openid-configuration.json`, request));
    }

    // 5. Sitemap & robots.txt (apex canonical only; auth subdomain disallowed)
    if (pathname === '/sitemap.xml') {
      return applyHeaders(await env.ASSETS.fetch(new Request(`${url.origin}/sitemap-root.xml`, request)), '/sitemap-root.xml');
    }
    if (pathname === '/robots.txt') {
      const target = hostname === 'auth.talentxcel.in' ? '/robots-auth.txt' : '/robots-root.txt';
      return applyHeaders(await env.ASSETS.fetch(new Request(`${url.origin}${target}`, request)), target);
    }

    // 6. Edge Middleware (trailing slash, human head injection, 410/301 guards)
    const fetchShell = (input: string, init?: RequestInit) => env.ASSETS.fetch(new Request(input, init));
    const mwRes = await middleware(request, fetchShell);
    if (mwRes) return applyHeaders(mwRes, pathname);

    // 7. Bot prerender rewrites -> /api/seo-render (with Cloudflare Edge Cache)
    const ua = request.headers.get('user-agent') || '';
    if (
      BOT_UA.test(ua) &&
      !/^\/(api|_next|static|favicon\.ico|manifest\.json|robots\.txt|sitemap|sitemaps|assets)/.test(pathname) &&
      !/\.[a-z0-9]{2,5}$/i.test(pathname)
    ) {
      const cacheKey = new Request(`https://seo-cache.talentxcel.in/v3${pathname}`);
      const cache = (caches as unknown as { default: Cache }).default;
      const cached = await cache.match(cacheKey);
      if (cached) return cached;

      const rewriteUrl = new URL(request.url);
      rewriteUrl.pathname = '/api/seo-render';
      rewriteUrl.searchParams.set('path', pathname.replace(/^\/+/, ''));
      const seoRes = await seoRender(new Request(rewriteUrl.toString(), request));
      if (seoRes.status === 200) {
        _ctx.waitUntil(cache.put(cacheKey, seoRes.clone()));
      }
      return seoRes;
    }

    // 8. Static Assets + SPA fallback
    const assetRes = await env.ASSETS.fetch(request);
    if (assetRes.status !== 404 || /\.[a-z0-9]{2,5}$/i.test(pathname)) {
      return applyHeaders(assetRes, pathname);
    }
    const spaRes = await env.ASSETS.fetch(new Request(`${url.origin}/index.html`, request));
    return applyHeaders(spaRes, pathname);
  },

  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    populateEnv(env);
    const cronToken = (env.CRON_SECRET || env.TALENTXCEL_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY || '') as string;
    const req = new Request('https://talentxcel.in/api/email/process-queue', {
      method: 'POST',
      headers: {
        'x-cron-source': 'cloudflare-workers',
        ...(cronToken ? { Authorization: `Bearer ${cronToken}` } : {}),
      },
    });
    ctx.waitUntil(API_ROUTES['/api/email/process-queue'](req));
  },
};
