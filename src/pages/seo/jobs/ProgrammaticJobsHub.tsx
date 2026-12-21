import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { SEOHead } from '@/components/seo/SEOHead';
import { CleanJobCard } from '@/components/jobs/CleanJobCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  PROGRAMMATIC_INDUSTRIES,
  PROGRAMMATIC_CAREER_LEVELS,
  PROGRAMMATIC_TOP_CITIES,
  findProgrammaticIndustry,
  findProgrammaticLevel,
  parseRoleInCitySlug,
} from '@/config/programmaticJobsTaxonomy';
import { Briefcase, ChevronRight, Layers, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';

const PAGE_SIZE = 20;

const formatLabel = (slug: string) =>
  slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export const ProgrammaticJobsHub: React.FC = () => {
  const params = useParams<{
    industrySlug?: string;
    levelSlug?: string;
    role?: string;
    city?: string;
    slugOrId?: string;
  }>();
  const location = useLocation();

  const resolved = useMemo(() => {
    const industry = findProgrammaticIndustry(params.industrySlug || params.role);
    const level = findProgrammaticLevel(params.levelSlug || params.city);
    const roleCity = parseRoleInCitySlug(params.slugOrId);

    if (industry && level) {
      return {
        mode: 'industry-level' as const,
        industry,
        level,
        canonicalPath: `/jobs/${industry.slug}/${level.slug}`,
      };
    }
    if (industry) {
      return {
        mode: 'industry' as const,
        industry,
        canonicalPath: `/jobs/industry/${industry.slug}`,
      };
    }
    if (level) {
      return {
        mode: 'level' as const,
        level,
        canonicalPath: `/jobs/level/${level.slug}`,
      };
    }
    if (roleCity) {
      return {
        mode: 'role-city' as const,
        roleSlug: roleCity.roleSlug,
        citySlug: roleCity.citySlug,
        roleName: formatLabel(roleCity.roleSlug),
        cityName: formatLabel(roleCity.citySlug),
        canonicalPath: `/jobs/${roleCity.roleSlug}-in-${roleCity.citySlug}`,
      };
    }
    return {
      mode: 'fallback' as const,
      canonicalPath: location.pathname || '/jobs',
    };
  }, [params.industrySlug, params.levelSlug, params.role, params.city, params.slugOrId, location.pathname]);

  const [jobs, setJobs] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setPage(1);
  }, [resolved.canonicalPath]);

  useEffect(() => {
    let active = true;
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const nowIso = new Date().toISOString();
        let query = supabase
          .from('jobs')
          .select(
            'id, title, company_name, location, industry, employment_type, experience_level, min_experience, max_experience, salary_min, salary_max, skills_required, description, posted_at, seo_slug',
            { count: 'exact' }
          )
          .eq('is_active', true)
          .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
          .order('posted_at', { ascending: false });

        if (resolved.mode === 'industry' || resolved.mode === 'industry-level') {
          const kwFilters = resolved.industry.keywords
            .slice(0, 6)
            .flatMap((kw) => [`industry.ilike.%${kw}%`, `title.ilike.%${kw}%`]);
          if (kwFilters.length > 0) {
            query = query.or(kwFilters.join(','));
          }
        }

        if (resolved.mode === 'level' || resolved.mode === 'industry-level') {
          const lvl = resolved.level;
          if (lvl.employmentTypes && lvl.employmentTypes.length > 0) {
            query = query.or(
              lvl.experienceKeywords
                .map((k) => `experience_level.ilike.%${k}%,title.ilike.%${k}%`)
                .concat(lvl.employmentTypes.map((t) => `employment_type.ilike.%${t}%`))
                .join(',')
            );
          } else {
            query = query.or(
              `and(min_experience.gte.${lvl.minExp},min_experience.lte.${lvl.maxExp}),` +
                lvl.experienceKeywords.map((k) => `experience_level.ilike.%${k}%`).join(',')
            );
          }
          if (lvl.maxExp <= 2) {
            for (const excl of ['senior', 'sr.', 'lead', 'manager', 'director', 'vp', 'principal', 'head', 'chief']) {
              query = query.not('title', 'ilike', `%${excl}%`);
            }
          }
        }

        if (resolved.mode === 'role-city') {
          query = query.ilike('title', `%${resolved.roleName}%`);
          const cityMeta = PROGRAMMATIC_TOP_CITIES.find((c) => c.slug === resolved.citySlug);
          if (cityMeta && cityMeta.aliases.length > 1) {
            query = query.or(cityMeta.aliases.map((a) => `location.ilike.%${a}%`).join(','));
          } else {
            query = query.ilike('location', `%${resolved.cityName}%`);
          }
        }

        const from = (page - 1) * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;
        const { data, count, error } = await query.range(from, to);
        if (!active) return;
        if (error) {
          console.error('ProgrammaticJobsHub query error:', error);
          setJobs([]);
          setTotalCount(0);
        } else {
          setJobs(data || []);
          setTotalCount(count || 0);
        }
      } catch (err) {
        if (active) {
          console.error('ProgrammaticJobsHub unexpected error:', err);
          setJobs([]);
          setTotalCount(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchJobs();
    return () => {
      active = false;
    };
  }, [resolved, page]);

  // Dynamic SEO Title, Description, H1 & Intro Copy
  const seoMeta = useMemo(() => {
    const countLabel = totalCount > 0 ? `${totalCount}+ ` : '';
    if (resolved.mode === 'industry-level') {
      const title = `${resolved.level.name} ${resolved.industry.name} Jobs (2026) | TalentXcel`;
      const description = `Apply to ${countLabel}verified ${resolved.level.name.toLowerCase()} jobs in ${resolved.industry.name}. Avg pay ${resolved.industry.avgSalaryRange}. 1-click apply & ATS resume tools.`;
      const h1 = `${resolved.level.name} ${resolved.industry.name} Jobs`;
      const intro = `${resolved.industry.summary} Typical compensation ranges ${resolved.industry.avgSalaryRange} across top hubs like ${resolved.industry.topCities.slice(0, 3).join(', ')}. ATS tip: ${resolved.level.atsTip}`;
      const breadcrumbs = [
        { name: 'Home', url: 'https://talentxcel.in/' },
        { name: 'Find Jobs', url: 'https://talentxcel.in/jobs' },
        { name: resolved.industry.name, url: `https://talentxcel.in/jobs/industry/${resolved.industry.slug}` },
        { name: resolved.level.name, url: `https://talentxcel.in${resolved.canonicalPath}` },
      ];
      const faqs = [
        {
          q: `How many verified ${resolved.industry.name} jobs for ${resolved.level.name} are open on TalentXcel?`,
          a: `TalentXcel currently lists ${totalCount} active ${resolved.level.name.toLowerCase()} opportunities in ${resolved.industry.name}, updated continuously from verified employers.`,
        },
        {
          q: `What is the average salary for ${resolved.industry.name} roles?`,
          a: `Compensation in ${resolved.industry.name} typically ranges between ${resolved.industry.avgSalaryRange}, depending on city, specialization, and experience.`,
        },
        {
          q: `How can I pass ATS screening for ${resolved.level.name} ${resolved.industry.name} jobs?`,
          a: `${resolved.level.atsTip} You can scan your resume free on TalentXcel before applying in 1 click.`,
        },
      ];
      return { title, description, h1, intro, breadcrumbs, faqs };
    }

    if (resolved.mode === 'industry') {
      const title = `${resolved.industry.name} Jobs (${totalCount > 0 ? `${totalCount} Live` : '2026 Hiring'}) | TalentXcel`;
      const description = `Explore ${countLabel}verified ${resolved.industry.name} jobs from freshers to executives. Avg pay ${resolved.industry.avgSalaryRange}. Apply in 1 click on TalentXcel.`;
      const h1 = `${resolved.industry.name} Jobs & Careers`;
      const intro = `${resolved.industry.summary} Top hiring cities include ${resolved.industry.topCities.join(', ')} with typical packages around ${resolved.industry.avgSalaryRange}. ${resolved.industry.atsTip}`;
      const breadcrumbs = [
        { name: 'Home', url: 'https://talentxcel.in/' },
        { name: 'Find Jobs', url: 'https://talentxcel.in/jobs' },
        { name: resolved.industry.name, url: `https://talentxcel.in${resolved.canonicalPath}` },
      ];
      const faqs = [
        {
          q: `How many verified ${resolved.industry.name} jobs are open on TalentXcel?`,
          a: `There are currently ${totalCount} active ${resolved.industry.name} job openings across India and remote teams on TalentXcel.`,
        },
        {
          q: `What is the average salary in ${resolved.industry.name}?`,
          a: `Verified ${resolved.industry.name} roles typically pay ${resolved.industry.avgSalaryRange} based on experience tier and location.`,
        },
        {
          q: `Which cities hire most for ${resolved.industry.name}?`,
          a: `Top hiring hubs include ${resolved.industry.topCities.join(', ')}, alongside hybrid and remote openings.`,
        },
      ];
      return { title, description, h1, intro, breadcrumbs, faqs };
    }

    if (resolved.mode === 'level') {
      const title = `${resolved.level.name} Jobs Across All Industries (2026) | TalentXcel`;
      const description = `Browse ${countLabel}verified ${resolved.level.name.toLowerCase()} jobs across IT, healthcare, finance, manufacturing & more. Apply in 1 click on TalentXcel.`;
      const h1 = `${resolved.level.name} Jobs`;
      const intro = `${resolved.level.summary} ATS resume tip: ${resolved.level.atsTip}`;
      const breadcrumbs = [
        { name: 'Home', url: 'https://talentxcel.in/' },
        { name: 'Find Jobs', url: 'https://talentxcel.in/jobs' },
        { name: resolved.level.name, url: `https://talentxcel.in${resolved.canonicalPath}` },
      ];
      const faqs = [
        {
          q: `How many verified ${resolved.level.name} jobs are open on TalentXcel?`,
          a: `TalentXcel currently features ${totalCount} active ${resolved.level.name.toLowerCase()} roles across 25+ industries.`,
        },
        {
          q: `Which industries hire ${resolved.level.name.toLowerCase()} candidates?`,
          a: `IT & Software, Banking & Finance, Healthcare, Manufacturing, Retail, and Education actively hire ${resolved.level.name.toLowerCase()} talent.`,
        },
        {
          q: `How should ${resolved.level.shortName} candidates optimize their resume?`,
          a: `${resolved.level.atsTip}`,
        },
      ];
      return { title, description, h1, intro, breadcrumbs, faqs };
    }

    if (resolved.mode === 'role-city') {
      const title = `${resolved.roleName} Jobs in ${resolved.cityName} (${totalCount > 0 ? `${totalCount} Live` : '2026'}) | TalentXcel`;
      const description = `Apply to ${countLabel}verified ${resolved.roleName} jobs in ${resolved.cityName}. Compare pay, check ATS resume fit, and apply in 1 click on TalentXcel.`;
      const h1 = `${resolved.roleName} Jobs in ${resolved.cityName}`;
      const intro = `Browse verified ${resolved.roleName} openings in ${resolved.cityName} across startups, enterprises, and mid-market employers. Tailor your resume with TalentXcel's free ATS checker and apply in 1 click.`;
      const breadcrumbs = [
        { name: 'Home', url: 'https://talentxcel.in/' },
        { name: 'Find Jobs', url: 'https://talentxcel.in/jobs' },
        { name: resolved.cityName, url: `https://talentxcel.in/locations/${resolved.citySlug}` },
        { name: `${resolved.roleName} in ${resolved.cityName}`, url: `https://talentxcel.in${resolved.canonicalPath}` },
      ];
      const faqs = [
        {
          q: `How many ${resolved.roleName} jobs in ${resolved.cityName} are open right now?`,
          a: `TalentXcel currently lists ${totalCount} verified ${resolved.roleName} openings in ${resolved.cityName}.`,
        },
        {
          q: `Can freshers apply for ${resolved.roleName} roles in ${resolved.cityName}?`,
          a: `Yes, several employers in ${resolved.cityName} offer entry-level and trainee ${resolved.roleName} tracks alongside experienced openings.`,
        },
        {
          q: `How do I apply faster to ${resolved.roleName} jobs on TalentXcel?`,
          a: `Use TalentXcel 1-Click Apply with your verified Career Passport or ATS-checked resume.`,
        },
      ];
      return { title, description, h1, intro, breadcrumbs, faqs };
    }

    return {
      title: 'Verified Jobs Across All Industries | TalentXcel',
      description: 'Browse verified jobs across all industries and career levels on TalentXcel.',
      h1: 'Verified Jobs',
      intro: 'Explore verified jobs across every industry and career level.',
      breadcrumbs: [
        { name: 'Home', url: 'https://talentxcel.in/' },
        { name: 'Find Jobs', url: 'https://talentxcel.in/jobs' },
      ],
      faqs: [],
    };
  }, [resolved, totalCount]);

  const jsonLdScripts = useMemo(() => {
    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: seoMeta.breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: b.url,
      })),
    };

    const itemListSchema =
      jobs.length > 0
        ? {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: seoMeta.h1,
            numberOfItems: Math.min(jobs.length, 10),
            itemListElement: jobs.slice(0, 10).map((job, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              url: `https://talentxcel.in/jobs/${job.seo_slug || job.id}`,
              name: job.title,
            })),
          }
        : null;

    const faqSchema =
      seoMeta.faqs.length > 0
        ? {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: seoMeta.faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: {
                '@type': 'Answer',
                text: f.a,
              },
            })),
          }
        : null;

    return [breadcrumbSchema, itemListSchema, faqSchema].filter(Boolean);
  }, [seoMeta, jobs]);

  const isZeroResults = !loading && totalCount === 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={seoMeta.title}
        description={seoMeta.description}
        canonical={`https://talentxcel.in${resolved.canonicalPath}`}
        noindex={isZeroResults}
      />
      <Helmet>
        {jsonLdScripts.map((schema, i) => (
          <script key={i} type="application/ld+json">
            {JSON.stringify(schema)}
          </script>
        ))}
      </Helmet>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Breadcrumb Trail */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          {seoMeta.breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.url}>
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5" />}
              <Link to={crumb.url.replace('https://talentxcel.in', '') || '/'} className="hover:text-primary">
                {crumb.name}
              </Link>
            </React.Fragment>
          ))}
        </nav>

        {/* Hero Summary Banner */}
        <header className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-4 shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1 text-xs">
              <Briefcase className="w-3 h-3" />
              {loading ? 'Loading live jobs...' : `${totalCount} Verified Openings`}
            </Badge>
            {(resolved.mode === 'industry' || resolved.mode === 'industry-level') && (
              <Badge variant="outline" className="gap-1 text-xs">
                <Sparkles className="w-3 h-3 text-primary" />
                {resolved.industry.avgSalaryRange}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {seoMeta.h1}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-3xl">
            {seoMeta.intro}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link to="/resume/ats-check">
              <Button size="sm" variant="outline" className="gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Free ATS Resume Check
              </Button>
            </Link>
            <Link to="/jobs">
              <Button size="sm" variant="ghost">
                All Jobs Directory →
              </Button>
            </Link>
          </div>
        </header>

        {/* Matrix Quick Filter: Career Levels inside Industry */}
        {resolved.mode === 'industry' && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1 mr-1">
              <Layers className="w-3.5 h-3.5" /> Filter by Career Level:
            </span>
            {PROGRAMMATIC_CAREER_LEVELS.map((lvl) => (
              <Link
                key={lvl.slug}
                to={`/jobs/${resolved.industry.slug}/${lvl.slug}`}
                className="px-3 py-1 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground text-xs font-medium transition-colors"
              >
                {lvl.shortName}
              </Link>
            ))}
          </div>
        )}

        {/* Job Results */}
        {loading ? (
          <div className="py-12 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : jobs.length > 0 ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              {jobs.map((job) => (
                <CleanJobCard key={job.id} job={job} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="text-xs text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 text-center space-y-4">
            <h2 className="text-lg font-semibold text-foreground">
              No active openings match this exact filter right now
            </h2>
            <p className="text-sm text-muted-foreground max-w-xl mx-auto">
              Explore active hiring across related industries, career levels, and major cities below.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {PROGRAMMATIC_INDUSTRIES.slice(0, 6).map((ind) => (
                <Link
                  key={ind.slug}
                  to={`/jobs/industry/${ind.slug}`}
                  className="px-3 py-1.5 rounded-xl bg-muted hover:bg-primary hover:text-primary-foreground text-xs font-medium transition-colors"
                >
                  {ind.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* FAQs */}
        {seoMeta.faqs.length > 0 && (
          <section className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-foreground">Frequently Asked Questions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {seoMeta.faqs.map((faq) => (
                <div key={faq.q} className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1.5">
                  <h3 className="text-sm font-semibold text-foreground">{faq.q}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Cross-Linking Footer Hub */}
        <section className="bg-muted/30 border border-border rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-primary" /> Explore More Industries &amp; Career Levels
          </h2>
          <div className="flex flex-wrap gap-2">
            {PROGRAMMATIC_INDUSTRIES.map((ind) => (
              <Link
                key={ind.slug}
                to={`/jobs/industry/${ind.slug}`}
                className="px-2.5 py-1 rounded-lg bg-card border border-border text-xs text-muted-foreground hover:text-primary"
              >
                {ind.name}
              </Link>
            ))}
            {PROGRAMMATIC_CAREER_LEVELS.map((lvl) => (
              <Link
                key={lvl.slug}
                to={`/jobs/level/${lvl.slug}`}
                className="px-2.5 py-1 rounded-lg bg-card border border-border text-xs text-muted-foreground hover:text-primary"
              >
                {lvl.shortName}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProgrammaticJobsHub;
