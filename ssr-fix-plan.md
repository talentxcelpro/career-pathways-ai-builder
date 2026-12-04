# SSR & SEO Remediation Plan (`talentxcel.in`)

**Branch:** `security/phase1-network-remediation` (Staging only — do NOT touch `main` or production)
**Status:** Awaiting approval (no source files modified)

---

## 1. Audit Summary (Current Architecture)

- **Build & Framework:** Vite + React + TypeScript SPA (`package.json`, `vite.config.ts`).
- **Hosting & Edge:** Vercel (`vercel.json`, `middleware.ts` on Vercel Edge Network, `api/seo-render.js`).
- **Head & Meta Injection:**
  - `index.html` provides the default `<head>` and `"Loading your experience..."` shell.
  - `scripts/prerender-static-seo.ts` (run in `postbuild`) patches `<title>`, `<meta name="description">`, and `<link rel="canonical">` for a subset of static routes in `dist/`.
  - `middleware.ts` intercepts `BOT_UA` (`Googlebot`, etc.) only for `config.matcher` (`/passport/public/:username*`, `/company/:slug*`, `/jobs/:path*`, `/colleges/:path*`, `/salaries/:path*`, `/salary/:path*`, `/career-map/:path*`, `/resume/:path*`, `/learning/:path*`).
  - **Root & Unmatched Routes:** `/`, `/jobs`, `/colleges`, `/about`, and all subdomain roots (`jobs.talentxcel.in/`, `passport.talentxcel.in/`, `employers.talentxcel.in/`) fall through to the static `index.html` shell containing `"Loading your experience..."` and **no `<h1>`**.
- **HTTPS / `http://` Audit:**
  - `index.html` and `src/` use relative `/talentxcel-brand-logo.png` or `https://talentxcel.in/assets/talentxcel-brand-logo.png`.
  - No `http://` asset, canonical, or OG URLs were found in `index.html`, `src/`, or `public/` (only standard XML/SVG namespace URIs such as `http://www.w3.org/2000/svg`).

---

## 2. Option Comparison (Effort, Risk, SEO Impact)

| Option | Effort | Risk | SEO Impact | Scalability (Phase 2: 500k pSEO Hubs) & Live Supabase Data |
| :--- | :--- | :--- | :--- | :--- |
| **A. Dynamic Prerendering / Edge HTML Injection** (extend `middleware.ts` + `api/seo-render.js` or Prerender.io / headless Chrome) | **Low–Medium** (2–4 days) | **Low** — Zero impact on human SPA users; no router/framework rewrite. | **High** — Googlebot immediately receives unique `<title>`, meta, HTTPS canonical, `<h1>`, and real Supabase-backed body HTML. | **Scales to 500k+ routes** via on-demand edge/serverless rendering + CDN `s-maxage` + `stale-while-revalidate` caching. Queries live Supabase (`seo_slug`, `job_status`, `unexpired jobs >= 10` rule) at request time. |
| **B. SSG/SSR Migration (Next.js or Remix)** for indexable routes | **High** (3–6 weeks) | **High** — Major refactor of Vite SPA, React Router, auth, Capacitor mobile build, and Vercel routing. | **Highest** — Native SSR/ISR for both bots and humans, best Core Web Vitals (LCP). | **Scales via ISR** (`revalidate`), but 500k routes require careful on-demand ISR + Supabase connection pooling. |
| **C. Build-time Prerender** (`vite-plugin-ssr` / `react-snap` / expanded `prerender-static-seo.ts`) | **Medium** (1–2 weeks) | **Medium** — Build times explode beyond ~5k–10k routes; stale job data between deploys. | **Medium–High** for static pages; poor for live jobs. | **Does NOT scale to 500k routes** at build time (would exceed Vercel 45-min build limit) and cannot reflect live `job_status` / expiry without constant rebuilds. |

### Recommendation: **Option A (Edge/Serverless Dynamic Prerendering via `middleware.ts` + `api/seo-render.js`)**
- **Why:** TalentXcel already has `middleware.ts` and `api/seo-render.js` in place on Vercel. Extending this pipeline to cover `/`, `/jobs`, `/colleges`, `/about`, `/resume-builder`, and subdomain roots (`jobs.`, `passport.`, `employers.`)—while replacing `"Loading your experience..."` with real server-rendered HTML—delivers immediate SEO parity with **lowest risk** and **scales to 500k Phase 2 pSEO hubs** using on-demand rendering + Vercel CDN caching (`s-maxage=3600, stale-while-revalidate=86400`).
- **Live Supabase Data:** `api/seo-render.js` queries Supabase directly using `seo_slug` and `job_status`, enforcing the city hub eligibility rule (`unexpired jobs >= 10` -> `index, follow`; `< 10` -> `noindex, follow`, zero fake data).

---

## 3. Implementation Constraints (Post-Approval)

1. **Complete Initial HTML:** Every indexable route returns unique `<title>`, `<meta name="description">`, HTTPS `<link rel="canonical">`, exactly one `<h1>`, and real body content (job list, salary table, college list) with **no** `"Loading your experience..."` in the response.
2. **Hub Eligibility Rule:** Index city hubs only when `unexpired jobs >= 10`; otherwise emit `<meta name="robots" content="noindex, follow">`. Zero fake data.
3. **Pipeline Alignment:** Read job data from `seo_slug` and `job_status`.
4. **Force HTTPS Everywhere:** 301 redirects for HTTP -> HTTPS, HTTPS canonicals, OG tags, sitemap URLs, and asset paths.
5. **Loading Shell & `<noscript>`:** Replace the generic loading shell with real server-rendered content for bots/initial HTML and keep a meaningful `<noscript>` fallback.
6. **CI Guardrail (`scripts/seo-ci-gate.ts`):** Fail the build if any key route's raw HTML contains `"Loading your experience..."`, lacks an `<h1>`, or contains an `http://` URL (excluding XML/SVG namespace URIs).

---

## 4. Verification Checklist

- [ ] **Raw-HTML `curl -A "Googlebot"` check** on all 10 sample routes + 3 subdomains (`jobs.`, `passport.`, `employers.`) before and after deployment to staging.
- [ ] **Google Search Console URL Inspection** -> *Test Live URL* -> *View Tested Page* -> Screenshot & HTML on 3 inner pages (`/jobs`, `/colleges`, `/salary`).
- [ ] **Sitemap Audit:** Confirm `sitemap*.xml` lists only indexable URLs (no `noindex`, no 404/410, no `<10` job city hubs).
- [ ] **Mixed-Content Check:** Confirm zero mixed-content warnings in browser DevTools console.

---

## 5. Files Intended to Modify (After Approval)

- `middleware.ts` — Expand `config.matcher` to include `/`, `/jobs`, `/colleges`, `/about`, `/resume-builder`, and subdomain roots; route bot/SSR requests to `api/seo-render.js`.
- `api/seo-render.js` — Add/fix HTML rendering for `/`, `/jobs`, `/colleges`, `/about`, `/resume-builder`, and subdomain roots; enforce `unexpired jobs >= 10` hub rule and HTTPS canonicals.
- `index.html` — Replace generic `"Loading your experience..."` shell with meaningful `<noscript>` fallback and clean initial structure.
- `scripts/prerender-static-seo.ts` — Ensure `<h1>` and body content are injected for any statically prerendered routes.
- `scripts/seo-ci-gate.ts` — Add CI guardrail failing the build on `"Loading your experience..."`, missing `<h1>`, or `http://` URLs.
