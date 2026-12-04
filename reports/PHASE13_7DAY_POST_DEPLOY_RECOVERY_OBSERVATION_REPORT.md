# TALENTXCEL — PHASE 13: 7-DAY POST-DEPLOY SEO RECOVERY, GSC ATTRIBUTION & REGRESSION OBSERVATION REPORT

**Observation Date:** 2026-11-26 (`13:15 IST`)  
**Phase 12 Production Deploy Window:** `2026-11-25` – `2026-11-26` (GA4 Key Events registered `2026-11-26T02:00Z`)  
**Mode:** Observation-First (Zero UI changes, zero mass page generation, zero unapproved mutations)  
**Baseline Reference:** [PHASE12_SEARCH_RECOVERY_AND_INDEXATION_PARITY_REPORT.md](file:///c:/Users/Arshid.Wani/talentxcel-local/reports/PHASE12_SEARCH_RECOVERY_AND_INDEXATION_PARITY_REPORT.md)

---

## 1. Baseline & Executive Summary

Phase 13 audited live Google Search Console (GSC), GSC URL Inspection API, GSC Sitemaps API, GA4 Admin & Data API (`properties/499367883`), and live production HTTP/SSR responses on `https://talentxcel.in` and `https://salary.talentxcel.in`.

**Critical Freshness Finding:** Because Phase 12 was deployed on `2026-11-25`/`2026-11-26` and GSC Search Analytics currently has a **2-day reporting lag** (latest complete date: **`2026-11-24`**), **0 full post-deploy days** are visible in GSC Search Analytics yet. Accordingly, this report establishes the exact aligned pre-deploy baseline, confirms live production HTTP/SSR health, proves via URL Inspection which recovered URLs are still awaiting Googlebot recrawl, and verifies GA4 Key Event activation and `seo_landing_view` deduplication in live GA4 telemetry.

---

## 2. GSC Comparison (Aligned Complete Windows — `https://talentxcel.in/` & `sc-domain:salary.talentxcel.in`)

> Note: The workspace service account has verified access to `https://talentxcel.in/` (`siteOwner`) and 9 subdomain `sc-domain:` properties (including `sc-domain:salary.talentxcel.in`), not `sc-domain:talentxcel.in`.

### 2.1 Apex Property (`https://talentxcel.in/`)

| Window | Date Range | Clicks | Impressions | CTR | Avg Position |
|---|---|---:|---:|---:|---:|
| **Latest 7d** | `2026-11-18` .. `2026-11-24` | `218` | `10,710` | `2.04%` | `15.62` |
| **Previous 7d** | `2026-11-11` .. `2026-11-17` | `111` | `15,352` | `0.72%` | `24.77` |
| **7d Delta** | — | **`+96.4%`** | `-30.2%` | **`+1.32 pp`** | **`+9.15` pos** |
| **Latest 28d** | `2026-10-28` .. `2026-11-24` | `495` | `41,587` | `1.19%` | `28.16` |
| **Previous 28d** | `2026-09-30` .. `2026-10-27` | `168` | `7,808` | `2.15%` | `31.82` |

### 2.2 Country & Device Breakdown (Latest 7d: `2026-11-18` .. `2026-11-24`)

- **Top Countries:** India (`ind`): `208` clicks, `9,078` impressions, `2.29%` CTR, pos `15.2`; Canada (`can`): `1` click, `53` imp, pos `10.7`; UAE (`are`): `1` click, `48` imp, pos `21.3`; France (`fra`): `1` click, `25` imp, pos `14.9`.
- **Devices:** Mobile: `154` clicks, `4,055` imp (`3.80%` CTR, pos `9.8`); Desktop: `63` clicks, `6,614` imp (`0.95%` CTR, pos `19.2`); Tablet: `1` click, `41` imp (`2.44%` CTR, pos `20.1`).
- **Salary Subdomain (`sc-domain:salary.talentxcel.in`, 28d `2026-10-27`..`2026-11-23`):** `7` clicks, `4,208` impressions, `0.17%` CTR, avg position `14.3`.

---

## 3. GA4 Comparison (`properties/499367883`, `sessionDefaultChannelGroup == "Organic Search"`)

| Metric / Event | Latest 7d (`7dAgo..yesterday`) | Prev 7d (`14dAgo..8dAgo`) | Latest 28d (`28dAgo..yesterday`) | Prev 28d (`56dAgo..29dAgo`) |
|---|---:|---:|---:|---:|
| **Organic Sessions** | `286` (`224` users) | `435` (`343` users) | `1,118` (`864` users) | `181` (`91` users) |
| **GA4 `keyEvents` (Historical)** | `0` | `0` | `0` | `0` |
| **`sign_up` (Primary Key Event as of `2026-11-26T02:00Z`)** | `23` (`23` users, `23` sess) | `52` (`48` users, `48` sess) | `80` (`76` users, `76` sess) | `0` |
| **`application_submitted` (Primary Key Event as of `2026-11-26T02:00Z`)** | `68` (`50` users, `50` sess) | `106` (`63` users, `67` sess) | `174` (`113` users, `117` sess) | `0` |
| **`guest_apply_opened` (Secondary)** | `189` (`81` users, `84` sess) | `340` (`124` users, `133` sess) | `529` (`203` users, `217` sess) | `3` |
| **`ats_score_generated` (Secondary)** | `87` (`58` users, `58` sess) | `183` (`104` users, `111` sess) | `435` (`256` users, `270` sess) | `4` |
| **`apply_cta_clicked` (Secondary)** | `137` (`80` users, `83` sess) | `231` (`116` users, `121` sess) | `368` (`194` users, `204` sess) | `2` |
| **`seo_landing_view` (Diagnostic)** | **`213`** (`57` users, `3.74x`) | `12,765` (`91` users, `140.3x`) | `26,865` (`218` users) | `13,950` (`41` users) |

---

## 4. Recovered Page Performance & Lifecycle Separation

| URL | HTTP Verified (Live Bot) | Indexable | Submitted | Crawled (URL Inspection) | Indexed (GSC Inspection State) | Search-Visible (GSC 7d) |
|---|---|---|---|---|---|---|
| `/locations/varanasi` | **YES** (`200`, `603` words) | **YES** (`index, follow`) | **YES** (`sitemap-locations.xml`) | `2026-10-31T20:59Z` (stale pre-deploy) | **NO** (`Excluded by 'noindex' tag`) | `0` imp / `0` clk |
| `/locations/bangalore` | **YES** (`200`, `517` words) | **YES** (`index, follow`) | **YES** (`sitemap-locations.xml`) | `2026-11-14T18:03Z` | **YES** (`Submitted and indexed`) | `0` imp / `0` clk |
| `salary.talentxcel.in/salary/data-scientist` | **YES** (`200`, `634` words) | **YES** (`index, follow`) | **YES** (`sitemap-salary.xml`) | `2026-11-23T00:49Z` (stale pre-deploy) | **NO** (`Excluded by 'noindex' tag`) | **`671` imp**, `0` clk, pos `7.9` |
| `salary.talentxcel.in/salary/ui-ux-designer` | **YES** (`200`, `624` words) | **YES** (`index, follow`) | **YES** (`sitemap-salary.xml`) | `2026-11-04T01:21Z` | **YES** (`Submitted and indexed`) | **`162` imp**, `0` clk, pos `9.6` |
| `/resume/interview-prep/golang-developer` | **YES** (`200`, `540` words) | **YES** (`index, follow`) | **YES** (`sitemap-resume.xml`) | Never crawled (`URL is unknown to Google`) | **NO** (awaiting first crawl) | `0` imp on hub; `+250` imp on `"gin interview questions"` (pos `4.9`) |
| `/resume/interview-prep/...-part-3` | **YES** (`301` -> `/golang-developer`) | Redirects | Retired | `2026-10-31T08:41Z` (stale pre-`301`) | Legacy `Submitted and indexed` | Redirect consolidation pending recrawl |

---

## 5. Sitemap Health

- **GSC Sitemaps (`https://talentxcel.in/`):** **`19` submitted sitemaps**, **`0` errors**, **`0` warnings** (last downloaded `2026-11-24`–`2026-11-25`).
- **`sitemap-rankings.xml`:** Deleted from GSC (`HTTP 204`) and returning live **HTTP `410 Gone`** (`text/plain`, no SPA fallback).
- **`sitemap-network.xml`:** Live **HTTP `200`** with **`55` `<loc>` entries** (`0` duplicates; `41/41` sampled URLs returned `200 index, follow` with self-canonical).

---

## 6. Indexation Observations

- Google's index still reflects pre-Phase-12 crawls on `/locations/varanasi` (`Oct 31`), `/salary/data-scientist` (`Nov 23`), and legacy Golang `-part-3` (`Oct 31`).
- `/salary/ui-ux-designer` previously had a canonical mismatch in Google's Nov 4 crawl (`userCanonical: https://talentxcel.in/salary/ui-ux-designer` vs `googleCanonical: https://salary.talentxcel.in/salary/ui-ux-designer`); live SSR now emits the matching self-canonical `https://salary.talentxcel.in/salary/ui-ux-designer`.

---

## 7. Conversion Trends & Instrumentation

- **Key Events Active:** `sign_up` (`keyEvents/16418181505`, `ONCE_PER_SESSION`) and `application_submitted` (`keyEvents/16417952474`, `ONCE_PER_EVENT`) are live on GA4 property `499367883`. Historical `keyEvents = 0` in `w7`/`w28` reflects that GA4 does not backfill Key Event flags before `2026-11-26T02:00Z`.
- **`seo_landing_view` Duplication Resolved:** Daily Organic Search `seo_landing_view` dropped from `12,765` events / `91` users (`140.3x` in `prev7d`) to `13` events / `4` users on `2026-11-25` and `3` events / `2` users (`1.50x`) on `2026-11-26` partial.
- **Funnel Volume Note:** Organic sessions (`286` vs `435`) and `sign_up` (`23` vs `52`) were lower in the latest 7d window than the prior 7d window; this reflects pre-deploy traffic variance and cannot be attributed to Phase 12.

---

## 8. Regression Findings

- **`detectPhase12Regressions()`:** **`0` alerts (`[]`)** across all 15 SSR/client parity probes (`/locations/varanasi`, `/locations/bangalore`, `/locations/doha`, `/salary/data-scientist`, `/salary/ui-ux-designer`, `/career-insights/salary/data-scientist-salary-in-hyderabad`, `/sitemap-rankings.xml`, `/resume/interview-prep/golang-developer`, 4 Golang `301`s, `/nonexistent-role-part-3`, `/network/locations/noida`, `/network/skills/react`).
- **Normal Fluctuations vs. Technical Failures:** Query-level declines such as `"talentxcel"` (`-40` imp, clicks steady `33` vs `32`, pos `1.0`) and `"data analytics course in nagpur"` (`-38` imp) are normal SERP fluctuations, not technical regressions.

---

## 9. P0 — Critical Regression Queue

**None (`0` confirmed P0 technical or tracking regressions).**

---

## 10. P1 — Evidence-Based SEO Opportunity Queue (Queued, Not Executed)

1. **CTR Recovery on `salary.talentxcel.in` (`pos 7.9–9.6`, `0%` CTR):** `/salary/data-scientist` (`671` imp, pos `7.9`, `0` clicks) and `/salary/ui-ux-designer` (`162` imp, pos `9.6`, `0` clicks) rank on page 1 with zero clicks. Once recrawled post-Phase 12, evaluate SERP snippet titles/descriptions and structured data eligibility.
2. **Targeted GSC Indexing Request for Uncrawled Recoveries:** Submit `/locations/varanasi`, `https://salary.talentxcel.in/salary/data-scientist`, and `/resume/interview-prep/golang-developer` via GSC UI "Request Indexing" if Googlebot has not recrawled them by T+7d.
3. **Desktop CTR Optimization (`0.95%` Desktop vs `3.80%` Mobile):** Desktop drives `61.8%` of 7d impressions (`6,614` imp, pos `19.2`) with weak CTR (`0.95%`); prioritize title/meta improvements on top desktop page-2 queries once post-deploy GSC data matures.

---

## 11. P2 — Observation Queue (Insufficient Evidence to Intervene)

1. **7-Day Post-Deploy GSC Attribution (`2026-11-26`..`2026-12-02`):** Wait until `2026-12-03`+ (clearing GSC's 2–3 day lag) before evaluating post-deploy impressions, clicks, and Golang `301` consolidation.
2. **GA4 `keyEvents` Post-Activation Trend:** Observe `sign_up` and `application_submitted` Key Event counts across 7 full post-deploy days (`2026-11-26`..`2026-12-02`) before computing conversion-rate significance.

---

## 12. Production Evidence Summary

- Live Googlebot HTTP probes (`2026-11-26`): `sitemap-rankings.xml` (`410`), Golang legacy `-part-85` (`301`), `/resume/interview-prep/golang-developer` (`200 index, follow`), `/locations/varanasi` (`200 index, follow`), `salary.talentxcel.in/salary/data-scientist` & `ui-ux-designer` (`200 index, follow`), `sitemap-network.xml` (`200`, `55` `<loc>`).
- `verify_phase12.ts`: `0` regression alerts (`[]`).
- GSC Sitemaps API: `19` sitemaps, `0` errors.
- GA4 Admin API: `sign_up` (`keyEvents/16418181505`) and `application_submitted` (`keyEvents/16417952474`) active.

---

## 13. Data Freshness

- **GSC Search Analytics:** Complete through **`2026-11-24`** (2-day lag as of `2026-11-26`).
- **GSC URL Inspection:** Reflects last crawl timestamps (`2026-10-31` to `2026-11-23`), all predating Phase 12 deploy.
- **GA4 Data API:** Complete through **`2026-11-25`**, with partial intraday events for **`2026-11-26`**.

---

## 14. Attribution Limitations

1. **Zero Post-Deploy GSC Days Available:** Because GSC ends at `2026-11-24`, `7d` GSC gains (`+96.4%` clicks, `+9.15` avg position) cannot be attributed to Phase 12.
2. **Non-Retroactive GA4 Key Events:** `keyEvents = 0` in `w7`/`w28` is an artifact of activating `sign_up` and `application_submitted` on `2026-11-26`, not a tracking failure.
3. **Small Sample Sizes:** 7-day conversion counts (`23` sign-ups, `68` applications) and single-day post-deploy counts (`2026-11-26` partial) are too small for statistical significance claims.

---

## 15. Next Action Recommendation

Hold all P1/P2 content and metadata changes during the 7-day post-deploy observation window. On **`2026-12-05`** (after 7 full post-deploy days + GSC's 2–3 day lag), re-run `node scratch/phase13_observe.mjs` and `npx tsx scripts/search-intelligence/run-intelligence-cycle.ts` to verify Googlebot recrawl of `/locations/varanasi`, `/salary/data-scientist`, and `/resume/interview-prep/golang-developer`, confirm non-zero GA4 `keyEvents` attribution, and then execute P1 CTR recovery on `salary.talentxcel.in` and top Desktop page-2 queries.
