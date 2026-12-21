import React, { useEffect, useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SEOHead } from '@/components/seo/SEOHead';
import { 
  Search, Brain, Filter, TrendingUp, Building, MapPin, Zap, 
  Star, Heart, Clock, Users, Award, Sparkles, Target, 
  ChevronRight, Play, Mic, Shield, Rocket, Bell, Grid3X3,
  List, RotateCcw, Briefcase, Coins, ChevronLeft, Globe, Code2, Landmark, Layers, Cloud, GraduationCap, Building2
} from 'lucide-react';
import { z } from 'zod';

// Components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useJobsOptimized } from '@/hooks/useJobsOptimized';
import { useJobsCriticalPath } from '@/hooks/useJobsCriticalPath';
import { useRealtimeJobs, useRealtimeJobStats } from '@/hooks/useRealtimeJobs';
import { useStructuredData } from '@/hooks/useStructuredData';
import { useTXCIntegration } from '@/hooks/useTXCIntegration';
import { useTXCBalance } from '@/hooks/useTXCBalance';
import { useDebounce } from '@/hooks/useDebounce';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { conversionTelemetry } from '@/utils/conversionTelemetry';

// Industry Data
import { COMPREHENSIVE_INDUSTRIES, INDUSTRY_CATEGORIES, TRENDING_INDUSTRIES, HIGH_GROWTH_INDUSTRIES } from '@/data/industries';

// New Components for TalentSpark Experience
import { TalentSparkJobCard } from '@/components/jobs/TalentSparkJobCard';
import { SwipeableJobCard } from '@/components/jobs/SwipeableJobCard';
import { GlobalSearch } from '@/components/jobs/GlobalSearch';
import { ComprehensiveJobFilters } from '@/components/jobs/ComprehensiveJobFilters';
import { JobCategoriesGrid } from '@/components/jobs/JobCategoriesGrid';
import { HundredsOfIndustriesSection } from '@/components/jobs/HundredsOfIndustriesSection';
import { OptimizedJobCard } from '@/components/jobs/OptimizedJobCard';
import { CompactJobCard } from '@/components/jobs/CompactJobCard';
import { StickyHubJobAlertBar } from '@/components/jobs/StickyHubJobAlertBar';

// Input validation schema for security
const filtersSchema = z.object({
  search: z.string().trim().max(200, "Search query must be less than 200 characters").optional(),
  location: z.string().trim().max(100, "Location must be less than 100 characters").optional(),
  company_name: z.string().trim().max(100, "Company name must be less than 100 characters").optional(),
  employment_type: z.array(z.string()).optional(),
  experience_level: z.array(z.string()).optional(),
  salary_min: z.number().min(0).max(10000000).optional(),
  salary_max: z.number().min(0).max(10000000).optional(),
  is_remote: z.boolean().optional(),
  skills: z.array(z.string()).optional(),
  department: z.array(z.string()).optional(),
  company_type: z.array(z.string()).optional(),
  work_mode: z.array(z.string()).optional(),
  industry: z.array(z.string()).optional(),
  role_category: z.array(z.string()).optional(),
  education: z.array(z.string()).optional(),
  posted_by: z.array(z.string()).optional(),
  freshness: z.array(z.string()).optional(),
  company_id: z.string().optional(),
  country: z.array(z.string()).optional(),
  currency: z.array(z.string()).optional(),
  applicant_eligibility: z.array(z.string()).optional(),
}).passthrough();

const Jobs = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  // State Management
  const [filters, setFilters] = useState(() => {
    return {
      search: searchParams.get('search') || '',
      location: searchParams.get('location') || '',
      employment_type: searchParams.get('employment_type')?.split(',').filter(Boolean) || [],
      experience_level: searchParams.get('experience_level')?.split(',').filter(Boolean) || [],
      salary_min: parseInt(searchParams.get('salary_min') || '0'),
      salary_max: parseInt(searchParams.get('salary_max') || '0'),
      is_remote: searchParams.get('is_remote') === 'true',
      skills: searchParams.get('skills')?.split(',').filter(Boolean) || [],
      department: [],
      company_type: [],
      work_mode: [],
      industry: [],
      role_category: [],
      education: [],
      posted_by: [],
      freshness: [],
      company_id: searchParams.get('company') || '',
      country: [],
      currency: [],
      applicant_eligibility: [],
    };
  });

  const [sortBy, setSortBy] = useState('posted_at');
  const [directApplyOnly, setDirectApplyOnly] = useState(false);
  const [salaryDisclosedOnly, setSalaryDisclosedOnly] = useState(false);
  const [categoriesCollapsed, setCategoriesCollapsed] = useState(true);
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'card' | 'swipe' | 'list'>(() => {
    return window.innerWidth < 768 ? 'swipe' : 'card';
  });
  const [swipeIndex, setSwipeIndex] = useState(0);
  const [isVoiceSearching, setIsVoiceSearching] = useState(false);

  // Real TXC Integration
  const { earnTXC } = useTXCIntegration();

  // Safe filter update function with validation
  const updateFilters = (newFilters: any) => {
    try {
      const validatedFilters = filtersSchema.parse(newFilters);
      setFilters(prev => ({ ...prev, ...validatedFilters }));
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.warn('Invalid filter input:', error.errors);
        toast.error('Invalid search input. Please check your search terms.');
        return;
      }
      setFilters(prev => ({ ...prev, ...newFilters }));
    }
  };

  // Get current user and TXC balance
  const { txcBalance } = useTXCBalance();
  
  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUser(user);
    };
    getCurrentUser();
  }, []);

  // 300ms Debounce on search and location inputs to prevent keystroke query storms
  const debouncedSearch = useDebounce(filters.search, 300);
  const debouncedLocation = useDebounce(filters.location, 300);

  const effectiveFilters = useMemo(() => ({
    ...filters,
    search: debouncedSearch,
    location: debouncedLocation
  }), [filters, debouncedSearch, debouncedLocation]);

  // Critical path loading for faster initial render via SearchService
  const { 
    jobs: allJobs, 
    totalCount,
    hasMore,
    isLoading, 
    isLoadingMore,
    loadMore,
    isEnhancing,
    refetch
  } = useJobsCriticalPath(effectiveFilters, sortBy);

  // Real-time job statistics
  const { stats: jobStats } = useRealtimeJobStats();

  // Google Compliant Listing Schema â€” WebSite & CollectionPage (No individual JobPosting on listing page)
  const isJobsSubdomain = typeof window !== 'undefined' && window.location.hostname.includes('jobs.');
  const canonicalUrl = isJobsSubdomain ? 'https://jobs.talentxcel.in/' : 'https://talentxcel.in/jobs';

  const jobsSchema = useMemo(() => {
    if (!allJobs || allJobs.length === 0) return null;

    const domainOrigin = isJobsSubdomain ? 'https://jobs.talentxcel.in' : 'https://talentxcel.in';
    const pageUrl = isJobsSubdomain ? 'https://jobs.talentxcel.in/' : 'https://talentxcel.in/jobs';

    return {
      "@context": "https://schema.org/",
      "@graph": [
        {
          "@type": "WebSite",
          "name": "TalentXcel Jobs",
          "url": domainOrigin,
          "potentialAction": {
            "@type": "SearchAction",
            "target": {
              "@type": "EntryPoint",
              "urlTemplate": `${domainOrigin}/jobs?search={search_term_string}`
            },
            "query-input": "required name=search_term_string"
          }
        },
        {
          "@type": "CollectionPage",
          "name": "TalentXcel Job Listings",
          "description": "Find your next career opportunity with AI-powered job matching",
          "url": pageUrl,
          "mainEntity": {
            "@type": "ItemList",
            "numberOfItems": totalCount,
            "itemListElement": allJobs.slice(0, 10).map((job, index) => ({
              "@type": "ListItem",
              "position": index + 1,
              "url": `https://talentxcel.in/jobs/${job.seo_slug || job.id}`,
              "name": job.title || 'Career Opportunity'
            }))
          }
        }
      ]
    };
  }, [allJobs, totalCount, isJobsSubdomain]);

  useStructuredData({ 
    schema: JSON.stringify(jobsSchema), 
    id: 'jobs-structured-data' 
  });

  // Get saved jobs
  const { data: savedJobsData = [] } = useQuery({
    queryKey: ['saved_jobs', currentUser?.id],
    queryFn: async () => {
      if (!currentUser) return [];
      
      const { data, error } = await supabase
        .from('saved_jobs')
        .select('job_id')
        .eq('user_id', currentUser.id);
      
      if (error) throw error;
      return data.map(item => item.job_id);
    },
    enabled: !!currentUser,
  });

  useEffect(() => {
    setSavedJobs(savedJobsData);
  }, [savedJobsData]);

  // Sort and categorize jobs â€” true job portal ranking:
  // default puts India + disclosed salary + directApply + newest FIRST
  const { featuredJobs, regularJobs, sortedJobs } = useMemo(() => {
    if (!allJobs) return { featuredJobs: [], regularJobs: [], sortedJobs: [] };

    const indiaRe =
      /india|bangalore|bengaluru|mumbai|delhi|hyderabad|pune|chennai|noida|gurgaon|gurugram|kolkata|ahmedabad|jaipur|lucknow|chandigarh|kochi|indore|bhopal|nagpur|madurai|thiruvananthapuram|coimbatore|surat|vadodara|mangalore|trichy|salem/i;

    const scoreJob = (j: any) => {
      const isIndia = indiaRe.test(`${j.location || ''} ${j.location_city || ''} ${j.seo_slug || ''}`) ? 1 : 0;
      const hasSalary = j.salary_min && j.salary_min > 0 ? 1 : 0;
      const isDirect = !j.external_url ? 1 : 0;
      return isIndia * 4 + hasSalary * 2 + isDirect;
    };

    const sorted = [...allJobs]
      .filter((j) => {
        if (directApplyOnly && j.external_url) return false;
        if (salaryDisclosedOnly && !(j.salary_min && j.salary_min > 0)) return false;
        return true;
      })
      .sort((a, b) => {
      switch (sortBy) {
        case 'salary_max':
          return (b.salary_max || 0) - (a.salary_max || 0);
        case 'views_count':
          return (b.views_count || 0) - (a.views_count || 0);
        case 'applications_count':
          return (a.applications_count || 0) - (b.applications_count || 0);
        default: {
          const sDiff = scoreJob(b) - scoreJob(a);
          if (sDiff !== 0) return sDiff;
          return new Date(b.posted_at || b.created_at).getTime() - new Date(a.posted_at || a.created_at).getTime();
        }
      }
    });

    const featured = sorted.filter((job) => job.is_featured).slice(0, 6);
    const featuredIds = new Set(featured.map((j) => j.id));

    return {
      featuredJobs: featured,
      regularJobs: sorted.filter((job) => !featuredIds.has(job.id)),
      sortedJobs: sorted,
    };
  }, [allJobs, sortBy, directApplyOnly, salaryDisclosedOnly]);

  // Handle job actions
  const handleSaveJob = async (jobId: string) => {
    if (!currentUser) {
      toast.error('Please login to save jobs');
      return;
    }

    try {
      if (savedJobs.includes(jobId)) {
        await supabase
          .from('saved_jobs')
          .delete()
          .eq('user_id', currentUser.id)
          .eq('job_id', jobId);
        
        setSavedJobs(prev => prev.filter(id => id !== jobId));
        toast.success('Job removed from saved');
      } else {
        await supabase
          .from('saved_jobs')
          .insert({ user_id: currentUser.id, job_id: jobId });
        
        setSavedJobs(prev => [...prev, jobId]);
        
        await supabase.rpc('update_user_txc_coins', {
          user_uuid: currentUser.id,
          coin_change: 5,
          reason: 'job_saved'
        });
        
        toast.success('Job saved! +5 TXC coins earned');
      }
    } catch (error) {
      toast.error('Failed to update saved jobs');
    }
  };

  const handleQuickApply = async (jobId: string) => {
    if (!currentUser) {
      toast.error('Please login to apply');
      return;
    }

    await supabase.rpc('update_user_txc_coins', {
      user_uuid: currentUser.id,
      coin_change: 10,
      reason: 'job_application'
    });
    
    toast.success('Quick Apply submitted! +10 TXC coins earned');
  };

  const handleJobApplication = async (jobId: string, applicationData: any) => {
    if (!currentUser) {
      toast.error('Please login to apply');
      return;
    }

    try {
      const { error } = await supabase
        .from('enhanced_job_applications')
        .insert({
          user_id: currentUser.id,
          job_id: jobId,
          status: 'applied',
          current_role: applicationData.currentRole,
          current_ctc: applicationData.currentCTC ? parseFloat(applicationData.currentCTC) * 100000 : null,
          expected_ctc: applicationData.expectedCTC ? parseFloat(applicationData.expectedCTC) * 100000 : null,
          notice_period: applicationData.noticePeriod,
          preferred_location: applicationData.location,
          resume_url: applicationData.resumeUrl,
          additional_files: [],
          application_data: {
            fullName: applicationData.fullName,
            email: applicationData.email,
            phoneNumber: applicationData.phoneNumber,
            yearsOfExperience: applicationData.yearsOfExperience,
            readyToRelocate: applicationData.readyToRelocate,
            coverLetter: applicationData.coverLetter,
            linkedinProfile: applicationData.linkedinProfile,
            portfolioWebsite: applicationData.portfolioWebsite,
            appliedAt: applicationData.appliedAt
          }
        });

      if (error) throw error;

      await supabase.rpc('update_user_txc_coins', {
        user_uuid: currentUser.id,
        coin_change: 10,
        reason: 'job_application'
      });

      toast.success('Application submitted successfully! +10 TXC coins earned');
      setSwipeIndex(prev => prev + 1);
    } catch (error) {
      console.error('Error submitting application:', error);
      toast.error('Failed to submit application. Please try again.');
    }
  };

  return (
    <>
      <SEOHead 
        title="TalentXcel Jobs — Discover Jobs That Match Your Ambition" 
        description="Search relevant jobs by role, skills, location, experience and salary, and take the next step in your career. Verified employers and direct 1-click ATS applications." 
        canonical={canonicalUrl} 
        type="website" 
      />

      <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-gradient-to-br from-background via-primary/5 to-secondary/5">
        
        {/* Compact, High-Efficiency Sticky Search & Filter Header */}
        <div className="border-b border-border/10 bg-background/95 backdrop-blur-md sticky top-0 z-20 shadow-xs">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 space-y-1.5">
            
            {/* Expanded Multi-Field Job Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                refetch();
              }}
              className="w-full"
            >
              <div className="flex flex-col md:flex-row items-stretch md:items-center w-full rounded-2xl md:rounded-full border border-slate-200 dark:border-border bg-white dark:bg-card shadow-sm p-1.5 gap-1.5 md:gap-0">
                {/* Skills / Designations / Companies */}
                <div className="flex items-center flex-1 min-w-0 px-3 py-1.5 md:border-r border-slate-200 dark:border-border/70">
                  <Search className="h-4 w-4 text-slate-400 shrink-0 mr-2" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => updateFilters({ search: e.target.value })}
                    placeholder="Enter skills / designations / companies"
                    className="w-full bg-transparent text-sm text-foreground placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                {/* Select Experience */}
                <div className="flex items-center md:w-48 shrink-0 px-3 py-1.5 md:border-r border-slate-200 dark:border-border/70">
                  <select
                    aria-label="Select experience"
                    value={filters.experience_level?.[0] || ''}
                    onChange={(e) =>
                      updateFilters({
                        experience_level: e.target.value ? [e.target.value] : [],
                      })
                    }
                    className="w-full bg-transparent text-sm text-foreground focus:outline-none cursor-pointer"
                  >
                    <option value="">Select experience</option>
                    <option value="entry">0-1 Years (Fresher)</option>
                    <option value="mid">1-3 Years</option>
                    <option value="senior">3-7 Years</option>
                    <option value="lead">5-10 Years</option>
                    <option value="executive">10+ Years</option>
                  </select>
                </div>

                {/* Enter Location */}
                <div className="flex items-center md:w-56 shrink-0 px-3 py-1.5">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0 mr-2" />
                  <input
                    type="text"
                    value={filters.location}
                    onChange={(e) => updateFilters({ location: e.target.value })}
                    placeholder="Enter location"
                    className="w-full bg-transparent text-sm text-foreground placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                {/* Search Button */}
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-2.5 transition-colors cursor-pointer"
                >
                  Search
                </button>
              </div>
            </form>

          </div>
        </div>

        {/* Main Content Area */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-3 pb-8">
          <div className="flex gap-4">
            
            {/* Left Sidebar - Compact Job Filters + Portal Quick Actions */}
            <aside
              className="flex-shrink-0 hidden lg:block"
              style={{ width: 184, minWidth: 184 }}
              aria-label="Job Filters"
            >
              <div className="sticky top-20 max-h-[calc(100vh-5.5rem)] overflow-y-auto scrollbar-thin space-y-2 pr-0.5">
                <div className="rounded-xl border border-slate-200/80 dark:border-border/60 bg-white/90 dark:bg-card/90 p-2 shadow-xs space-y-1.5">
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDirectApplyOnly((v) => !v)}
                      className={`w-full inline-flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all cursor-pointer border ${
                        directApplyOnly
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : 'bg-emerald-50/70 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Zap className="h-3 w-3" />
                        Direct Apply Only
                      </span>
                      {directApplyOnly && <span className="text-[10px]">ON</span>}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSalaryDisclosedOnly((v) => !v)}
                      className={`w-full inline-flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all cursor-pointer border ${
                        salaryDisclosedOnly
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-blue-50/70 text-blue-700 border-blue-200 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Coins className="h-3 w-3" />
                        Salary Disclosed
                      </span>
                      {salaryDisclosedOnly && <span className="text-[10px]">ON</span>}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-border/40">
                    <button
                      type="button"
                      onClick={() => {
                        if (currentUser) {
                          toast.success('Instant matching job alerts are active for your account!');
                          return;
                        }
                        window.dispatchEvent(new CustomEvent('txc:trigger-one-tap', { detail: { trigger: 'jobs_portal_alert_strip' } }));
                        toast.success('Sign in in 1 click to get instant matching job alerts!');
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 text-white px-1.5 py-1.5 text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Bell className="h-3 w-3 shrink-0" />
                      <span>{currentUser ? 'Alerts On' : 'Job Alerts'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        conversionTelemetry.track('signup_cta_click', { source: 'jobs' });
                        conversionTelemetry.setAcquisitionContext('jobs', '/jobs');
                        window.location.href = 'https://talentxcel.in/resume/ats-check?source=jobs';
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10 text-blue-600 dark:text-blue-400 px-1.5 py-1.5 text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span>ATS Audit</span>
                    </button>
                  </div>
                </div>
                <ComprehensiveJobFilters
                  filters={filters}
                  onFiltersChange={updateFilters}
                  onClearFilters={() => {
                    setFilters({
                      search: '', location: '', employment_type: [], experience_level: [],
                      salary_min: 0, salary_max: 0, is_remote: false, skills: [],
                      department: [], company_type: [], work_mode: [], industry: [],
                      role_category: [], education: [], posted_by: [], freshness: [], company_id: ''
                    });
                    setDirectApplyOnly(false);
                    setSalaryDisclosedOnly(false);
                    refetch();
                  }}
                  className="shadow-xs border-border/40"
                />
              </div>
            </aside>

            {/* Right Main Content â€” starts directly with Featured Opportunities */}
            <div className="flex-1 min-w-0">

              {/* Featured Jobs Section */}
              {featuredJobs.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <h2 className="text-sm sm:text-base font-bold">Featured Opportunities</h2>
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 text-[10px] px-1.5 py-0">Premium</Badge>
                  </div>
                  <div className={
                    viewMode === 'card' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5' :
                    viewMode === 'list' ? 'space-y-2' :
                    'space-y-3.5'
                  }>
                    {featuredJobs.map((job) => (
                      <TalentSparkJobCard
                        key={job.id}
                        job={job}
                        onSave={handleSaveJob}
                        onQuickApply={handleQuickApply}
                        isSaved={savedJobs.includes(job.id)}
                        txcReward={15}
                        viewMode={viewMode}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Regular Jobs Section */}
              <div>
                <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-border/20 flex-wrap gap-2.5">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-primary" />
                    <h2 className="text-base sm:text-lg font-bold">All Verified Openings</h2>
                    <Badge variant="outline" className="text-xs font-mono">{totalCount} total</Badge>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    {/* View Switcher: Cards / List / Swipe */}
                    <div className="inline-flex items-center bg-muted/60 p-0.5 rounded-lg border border-border/40">
                      <button
                        type="button"
                        onClick={() => setViewMode('card')}
                        className={`px-2 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${
                          viewMode === 'card' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                        }`}
                        title="Card View"
                      >
                        <Grid3X3 className="h-3 w-3" />
                        <span className="hidden sm:inline">Cards</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('list')}
                        className={`px-2 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${
                          viewMode === 'list' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                        }`}
                        title="List View"
                      >
                        <List className="h-3 w-3" />
                        <span className="hidden sm:inline">List</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => { setViewMode('swipe'); setSwipeIndex(0); }}
                        className={`px-2 py-1 rounded-md text-xs font-medium transition-colors flex items-center gap-1 ${
                          viewMode === 'swipe' ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                        }`}
                        title="Swipe Mode"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span className="hidden sm:inline">Swipe</span>
                      </button>
                    </div>

                    {/* Sort by dropdown */}
                    <div className="flex items-center gap-1">
                      <select 
                        value={sortBy} 
                        onChange={(e) => setSortBy(e.target.value)}
                        className="text-xs border border-border rounded-lg px-2 py-1 bg-background text-foreground h-7"
                      >
                        <option value="posted_at">Latest First</option>
                        <option value="salary_max">Highest Salary</option>
                        <option value="views_count">Most Popular</option>
                        <option value="applications_count">Easy Apply</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Job Content Based on Loading State */}
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center space-y-4">
                      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <p className="text-muted-foreground">Finding perfect job matches...</p>
                    </div>
                  </div>
                ) : allJobs.length === 0 ? (
                  <Card className="p-12 text-center">
                    <div className="space-y-4">
                      <div className="text-6xl">ðŸ”</div>
                      <h3 className="text-2xl font-bold">No jobs found</h3>
                      <p className="text-muted-foreground max-w-md mx-auto">
                        Try adjusting your filters or search terms to find more opportunities.
                      </p>
                      <Button onClick={() => {
                        setFilters({
                          search: '', location: '', employment_type: [], experience_level: [],
                          salary_min: 0, salary_max: 0, is_remote: false, skills: [],
                          department: [], company_type: [], work_mode: [], industry: [],
                          role_category: [], education: [], posted_by: [], freshness: [], company_id: ''
                        });
                        refetch();
                      }}>
                        Clear All Filters
                      </Button>
                    </div>
                  </Card>
                ) : (
                  <>
                    {/* Swipe Mode */}
                    {viewMode === 'swipe' ? (
                      <div className="max-w-md mx-auto">
                        <div className="text-center mb-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                          <div className="flex items-center justify-center gap-2 mb-2">
                            <RotateCcw className="h-5 w-5 text-purple-600" />
                            <span className="font-bold text-purple-800">Swipe Mode Active</span>
                          </div>
                          <p className="text-sm text-purple-700 mb-2">
                            Find your perfect job match with intelligent swiping
                          </p>
                          <div className="flex items-center justify-center gap-4 text-xs">
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                              <span>Reject</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                              <span>Super Apply</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              <span>Save</span>
                            </div>
                          </div>
                        </div>
                        
                        <SwipeableJobCard
                          jobs={sortedJobs}
                          currentIndex={swipeIndex}
                          onSave={handleSaveJob}
                          onQuickApply={handleQuickApply}
                          onReject={async (jobId) => {
                            if (currentUser) {
                              await supabase.rpc('update_user_txc_coins', {
                                user_uuid: currentUser.id,
                                coin_change: 2,
                                reason: 'job_rejected'
                              });
                              toast.success('Job rejected! +2 TXC coins for engagement');
                            }
                            setSwipeIndex(prev => prev + 1);
                          }}
                          onApplication={handleJobApplication}
                          isLoggedIn={!!currentUser}
                        />
                        
                        {swipeIndex >= regularJobs.length && (
                          <div className="text-center py-8">
                            <div className="text-6xl mb-4">ðŸŽ‰</div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">All caught up!</h3>
                            <p className="text-sm text-muted-foreground mb-4">
                              You've seen all available jobs. Check back later for new opportunities.
                            </p>
                            <Button onClick={() => setSwipeIndex(0)}>
                              Start Over
                            </Button>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Card and List Views */
                      <div className={
                        viewMode === 'card' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5' :
                        viewMode === 'list' ? 'space-y-2' :
                        'space-y-4'
                      }>
                        {regularJobs.map((job) => (
                          viewMode === 'list' ? (
                            <CompactJobCard
                              key={job.id}
                              job={job}
                              onSave={handleSaveJob}
                              onApply={handleQuickApply}
                              isSaved={savedJobs.includes(job.id)}
                            />
                          ) : (
                            <TalentSparkJobCard
                              key={job.id}
                              job={job}
                              onSave={handleSaveJob}
                              onQuickApply={handleQuickApply}
                              isSaved={savedJobs.includes(job.id)}
                              txcReward={15}
                              viewMode={viewMode}
                            />
                          )
                        ))}
                      </div>
                    )}

                    {/* Progressive Load More Opportunities */}
                    {hasMore && (
                      <div className="pt-8 pb-4 flex flex-col items-center justify-center gap-3">
                        <div className="text-xs text-muted-foreground font-mono">
                          Showing {allJobs.length} of {totalCount} active verified opportunities
                        </div>
                        <Button
                          size="lg"
                          variant="outline"
                          onClick={loadMore}
                          disabled={isLoadingMore}
                          className="px-8 py-3 text-sm font-bold bg-card hover:bg-primary hover:text-primary-foreground border-primary/30 shadow-md transition-all gap-2"
                        >
                          {isLoadingMore ? (
                            <>
                              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                              <span>Loading more opportunities...</span>
                            </>
                          ) : (
                            <>
                              <TrendingUp className="w-4 h-4 text-primary" />
                              <span>Load More Jobs (+{Math.min(24, totalCount - allJobs.length)})</span>
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                    {!hasMore && allJobs.length > 0 && totalCount > 24 && (
                      <div className="text-center py-6 text-xs text-muted-foreground border-t border-border/30 mt-6">
                        âœ“ You have viewed all {totalCount} active verified opportunities.
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Right Collapsible Glassy Category Rail (like /network) */}
            <aside
              aria-label="Quick Job Categories"
              className="hidden lg:block flex-shrink-0 relative select-none transition-all duration-300 ease-out"
              style={{
                width: categoriesCollapsed ? 54 : 188,
                minWidth: categoriesCollapsed ? 54 : 188,
                maxWidth: categoriesCollapsed ? 54 : 188,
              }}
            >
              <div
                className={`sticky top-20 relative rounded-[22px] border border-white/85 dark:border-white/15 transition-all duration-300 ${
                  categoriesCollapsed ? 'px-1.5 py-2.5' : 'p-2.5'
                }`}
                style={{
                  background:
                    'linear-gradient(155deg, rgba(255, 255, 255, 0.85) 0%, rgba(244, 247, 252, 0.75) 55%, rgba(255, 255, 255, 0.8) 100%)',
                  backdropFilter: 'blur(24px) saturate(160%)',
                  WebkitBackdropFilter: 'blur(24px) saturate(160%)',
                  boxShadow:
                    '0 16px 40px -12px rgba(15, 23, 42, 0.16), inset 0 1px 1px rgba(255, 255, 255, 0.95)',
                }}
              >
                {/* Collapse / Expand pill on left edge */}
                <button
                  type="button"
                  onClick={() => setCategoriesCollapsed((v) => !v)}
                  aria-label={categoriesCollapsed ? 'Expand categories' : 'Collapse categories'}
                  title={categoriesCollapsed ? 'Expand categories' : 'Collapse categories'}
                  className="flex h-6 w-6 items-center justify-center rounded-full border border-white/95 bg-white text-slate-800 shadow-md hover:scale-110 active:scale-95 transition-transform cursor-pointer"
                  style={{ position: 'absolute', left: -12, top: 18, zIndex: 30 }}
                >
                  {categoriesCollapsed ? (
                    <ChevronLeft className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </button>

                {!categoriesCollapsed && (
                  <div className="px-2 mb-2 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    Categories
                  </div>
                )}

                <div className={`space-y-1 ${categoriesCollapsed ? 'flex flex-col items-center' : ''}`}>
                  {[
                    {
                      id: 'remote',
                      label: 'Remote',
                      icon: Globe,
                      gradient: 'from-sky-400 to-blue-600',
                      active: filters.is_remote,
                      onClick: () => updateFilters({ is_remote: !filters.is_remote }),
                    },
                    {
                      id: 'ai',
                      label: 'AI & ML',
                      icon: Zap,
                      gradient: 'from-violet-400 to-purple-600',
                      active: filters.search === 'AI',
                      onClick: () => updateFilters({ search: filters.search === 'AI' ? '' : 'AI' }),
                    },
                    {
                      id: 'eng',
                      label: 'Tech & Eng',
                      icon: Code2,
                      gradient: 'from-blue-400 to-indigo-600',
                      active: filters.search === 'Engineer',
                      onClick: () => updateFilters({ search: filters.search === 'Engineer' ? '' : 'Engineer' }),
                    },
                    {
                      id: 'fintech',
                      label: 'FinTech',
                      icon: Landmark,
                      gradient: 'from-emerald-400 to-teal-600',
                      active: filters.search === 'Finance',
                      onClick: () => updateFilters({ search: filters.search === 'Finance' ? '' : 'Finance' }),
                    },
                    {
                      id: 'product',
                      label: 'Product',
                      icon: Layers,
                      gradient: 'from-pink-400 to-rose-600',
                      active: filters.search === 'Product',
                      onClick: () => updateFilters({ search: filters.search === 'Product' ? '' : 'Product' }),
                    },
                    {
                      id: 'cloud',
                      label: 'Cloud & DevOps',
                      icon: Cloud,
                      gradient: 'from-cyan-400 to-sky-600',
                      active: filters.search === 'Cloud',
                      onClick: () => updateFilters({ search: filters.search === 'Cloud' ? '' : 'Cloud' }),
                    },
                    {
                      id: 'marketing',
                      label: 'Marketing',
                      icon: TrendingUp,
                      gradient: 'from-orange-400 to-amber-600',
                      active: filters.search === 'Marketing',
                      onClick: () => updateFilters({ search: filters.search === 'Marketing' ? '' : 'Marketing' }),
                    },
                    {
                      id: 'freshers',
                      label: 'Freshers',
                      icon: GraduationCap,
                      gradient: 'from-emerald-500 to-green-600',
                      active: filters.experience_level?.some((l: string) =>
                        ['fresher', 'entry-level', '0-1 years'].includes(l.toLowerCase())
                      ),
                      onClick: () => {
                        const isFiltered = filters.experience_level?.some((l: string) =>
                          ['fresher', 'entry-level', '0-1 years'].includes(l.toLowerCase())
                        );
                        updateFilters({ experience_level: isFiltered ? [] : ['fresher'] });
                      },
                    },
                    {
                      id: 'mnc',
                      label: 'Fortune 500',
                      icon: Building2,
                      gradient: 'from-slate-500 to-slate-700',
                      active: filters.company_type?.includes('mnc'),
                      onClick: () =>
                        updateFilters({ company_type: filters.company_type?.includes('mnc') ? [] : ['mnc'] }),
                    },
                    {
                      id: 'copilot',
                      label: 'Copilot',
                      icon: Brain,
                      gradient: 'from-purple-500 to-blue-600',
                      active: false,
                      onClick: () => navigate('/career-dashboard'),
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={item.onClick}
                        className={`group relative flex items-center transition-all duration-150 cursor-pointer ${
                          categoriesCollapsed
                            ? `h-9 w-9 justify-center rounded-xl ${
                                item.active ? 'ring-2 ring-blue-500 scale-105' : 'hover:scale-105'
                              }`
                            : `w-full gap-2.5 px-2 py-1.5 rounded-xl text-left ${
                                item.active
                                  ? 'bg-white shadow-sm border border-blue-200 text-slate-900 font-bold'
                                  : 'hover:bg-white/60 text-slate-700'
                              }`
                        }`}
                      >
                        <div
                          className={`flex shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${item.gradient} text-white shadow-sm`}
                          style={{ width: categoriesCollapsed ? 30 : 24, height: categoriesCollapsed ? 30 : 24 }}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        {!categoriesCollapsed && (
                          <span className="text-[11.5px] font-semibold truncate">{item.label}</span>
                        )}
                        {categoriesCollapsed && (
                          <span className="pointer-events-none absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 z-50 whitespace-nowrap rounded-lg border border-white/85 bg-white/95 backdrop-blur-xl px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-lg opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
                            {item.label}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        </div>
        
        {/* Floating AI Career Intelligence Hub Button */}
        <div className="fixed bottom-6 right-6 z-50">
          <Button
            onClick={() => navigate('/ai-career-hub')}
            size="lg"
            className="h-14 w-14 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-110 group"
          >
            <Brain className="h-6 w-6 group-hover:animate-pulse" />
          </Button>
          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-3 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            AI Career Hub
          </div>
        </div>
      </div>
      
      {/* Mobile Bottom Navigation Spacer */}
      <div className="h-20 lg:h-0" />
      <StickyHubJobAlertBar
        roleName={filters.search || 'Tech & Corporate'}
        cityName={filters.location || 'India'}
      />
    </>
  );
};

export default Jobs;
