import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { SEOHead } from '@/components/seo/SEOHead';
import { CleanJobCard } from '@/components/jobs/CleanJobCard';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { resolveCompanyRecruitmentProfile } from '@/config/companyRecruitmentCatalog';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  IndianRupee,
  MapPin,
  Share2,
  Sparkles,
} from 'lucide-react';

export const CompanyRecruitmentHub: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const profile = useMemo(() => resolveCompanyRecruitmentProfile(slug || 'tata-steel'), [slug]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    const loadJobs = async () => {
      setLoading(true);
      try {
        const nowIso = new Date().toISOString();
        const aliasFilters = profile.searchAliases
          .slice(0, 4)
          .map((a) => `company_name.ilike.%${a}%`)
          .join(',');

        const { data, count, error } = await supabase
          .from('jobs')
          .select(
            'id, title, company_name, location, industry, employment_type, experience_level, salary_min, salary_max, skills_required, description, posted_at, seo_slug',
            { count: 'exact' }
          )
          .eq('is_active', true)
          .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
          .or(aliasFilters)
          .order('posted_at', { ascending: false })
          .limit(20);

        if (!active) return;
        if (!error) {
          setJobs(data || []);
          setTotalCount(count || 0);
        } else {
          setJobs([]);
          setTotalCount(0);
        }
      } catch {
        if (active) {
          setJobs([]);
          setTotalCount(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadJobs();
    return () => {
      active = false;
    };
  }, [profile]);

  const canonicalUrl = `https://talentxcel.in/company/${profile.slug}/careers-2026`;
  const countLabel = totalCount > 0 ? `${totalCount}+` : 'Verified';
  const seoTitle = `${profile.name} Recruitment 2026: Fresher, GET & Experienced Jobs, Eligibility & Salary | TalentXcel`;
  const seoDescription = `Explore ${countLabel} verified openings at ${profile.name} for 2026. Check fresher/GET eligibility, selection process, in-hand salary, and apply in 1 click on TalentXcel.`;

  const faqs = useMemo(
    () => [
      {
        q: `How many active openings does ${profile.name} have on TalentXcel in 2026?`,
        a: `TalentXcel currently tracks ${totalCount} active openings at ${profile.name} across ${profile.topLocations.slice(0, 4).join(', ')} and remote teams.`,
      },
      {
        q: `What is the eligibility for ${profile.name} Fresher & GET recruitment?`,
        a: profile.eligibility,
      },
      {
        q: `What is the expected salary at ${profile.name}?`,
        a: `Fresher / GET packages typically range ${profile.salaryBands.fresherGet}, mid-level roles ${profile.salaryBands.midLevel}, and senior leadership ${profile.salaryBands.seniorLead}.`,
      },
    ],
    [profile, totalCount]
  );

  const jsonLdSchemas = useMemo(() => {
    const breadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://talentxcel.in/' },
        { '@type': 'ListItem', position: 2, name: 'Companies', item: 'https://talentxcel.in/companies' },
        { '@type': 'ListItem', position: 3, name: `${profile.name} Recruitment 2026`, item: canonicalUrl },
      ],
    };

    const itemList =
      jobs.length > 0
        ? {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: `${profile.name} Recruitment 2026 Jobs`,
            numberOfItems: Math.min(jobs.length, 10),
            itemListElement: jobs.slice(0, 10).map((job, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              url: `https://talentxcel.in/jobs/${job.seo_slug || job.id}`,
              name: job.title,
            })),
          }
        : null;

    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    };

    return [breadcrumb, itemList, faqSchema].filter(Boolean);
  }, [profile, canonicalUrl, jobs, faqs]);

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${profile.name} Recruitment 2026: Check eligibility, salary (${profile.salaryBands.fresherGet}) & apply in 1 click on TalentXcel: ${canonicalUrl}?utm_source=whatsapp&utm_medium=viral_loop`
  )}`;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={seoTitle} description={seoDescription} canonical={canonicalUrl} />
      <Helmet>
        {jsonLdSchemas.map((schema, i) => (
          <script key={i} type="application/ld+json">
            {JSON.stringify(schema)}
          </script>
        ))}
      </Helmet>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/companies" className="hover:text-primary">Companies</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-foreground font-medium">{profile.name} Recruitment 2026</span>
        </nav>

        {/* Hero Card */}
        <header className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-4 shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1 text-xs">
              <Building2 className="w-3.5 h-3.5 text-primary" />
              {profile.industry}
            </Badge>
            <Badge variant="outline" className="gap-1 text-xs">
              <Briefcase className="w-3.5 h-3.5 text-emerald-500" />
              {loading ? 'Checking live jobs...' : `${totalCount} Live Openings`}
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {profile.name} Recruitment 2026: Jobs, Eligibility &amp; Salary
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-3xl">
            {profile.overview}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link to="/resume/ats-check">
              <Button size="sm" className="gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Check Resume Fit for {profile.name}
              </Button>
            </Link>
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share on WhatsApp with 2 Friends to Unlock Priority Insights
            </a>
          </div>
        </header>

        {/* Structured Hiring Overview Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-primary" />
              Fresher &amp; GET Eligibility
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">{profile.eligibility}</p>
            <p className="text-[11px] text-foreground font-medium pt-1">
              Selection: <span className="text-muted-foreground font-normal">{profile.selectionProcess}</span>
            </p>
          </div>

          <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-emerald-500" />
              Estimated Salary Ranges (2026)
            </h2>
            <ul className="text-xs space-y-1.5 text-muted-foreground">
              <li className="flex justify-between">
                <span>Fresher / GET:</span>
                <strong className="text-foreground">{profile.salaryBands.fresherGet}</strong>
              </li>
              <li className="flex justify-between">
                <span>Mid-Level (3–7 yrs):</span>
                <strong className="text-foreground">{profile.salaryBands.midLevel}</strong>
              </li>
              <li className="flex justify-between">
                <span>Senior / Lead:</span>
                <strong className="text-foreground">{profile.salaryBands.seniorLead}</strong>
              </li>
            </ul>
          </div>

          <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-500" />
              Top Hiring Locations
            </h2>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {profile.topLocations.map((loc) => (
                <Link
                  key={loc}
                  to={`/locations/${loc.toLowerCase().replace(/\s+/g, '-')}`}
                  className="px-2.5 py-1 rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground text-xs font-medium transition-colors"
                >
                  {loc}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Live Matching Jobs */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Live {profile.name} Openings ({totalCount})
            </h2>
            <Link to="/jobs" className="text-xs font-semibold text-primary hover:underline">
              Browse all jobs →
            </Link>
          </div>
          {loading ? (
            <div className="py-10 flex justify-center">
              <LoadingSpinner />
            </div>
          ) : jobs.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {jobs.map((job) => (
                <CleanJobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl p-6 text-center space-y-3">
              <p className="text-sm text-muted-foreground">
                No direct openings listed for {profile.name} right now. Explore active openings in {profile.industry} or check back for the next recruitment cycle.
              </p>
              <Link to="/jobs">
                <Button size="sm" variant="outline">Explore Similar Verified Jobs</Button>
              </Link>
            </div>
          )}
        </section>

        {/* Recruitment FAQs */}
        <section className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-foreground">{profile.name} Recruitment FAQs</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {faqs.map((f) => (
              <div key={f.q} className="p-4 rounded-xl bg-muted/40 border border-border/60 space-y-1.5">
                <h3 className="text-sm font-semibold text-foreground">{f.q}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default CompanyRecruitmentHub;
