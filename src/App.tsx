import React, { useEffect, lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/sonner";
import { PageSpecificBottomNav } from '@/components/navigation/PageSpecificBottomNav';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useSearchParams, useParams } from "react-router-dom";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { navItems } from "./nav-items";
import { NavItem } from "./types/nav-item";
import { Navbar } from "./components/navigation/Navbar";
import { TopLoadingBar } from '@/components/navigation/TopLoadingBar';
import { ScrollRestoration } from '@/components/navigation/ScrollRestoration';
import { PageFallbackSkeleton } from '@/components/navigation/PageFallbackSkeleton';
import { RouteTransition } from '@/components/navigation/RouteTransition';
import { FooterWrapper } from "./components/layout/FooterWrapper";
import { OptimizedAuthProvider } from "./contexts/OptimizedAuthContext";
import { VoicePlayerProvider } from "@/contexts/VoicePlayerContext";
import { VoiceMiniPlayer } from "@/components/voice/VoiceMiniPlayer";
import { TXCAutoMiner } from '@/components/txc/TXCAutoMiner';
import { FinalLaunchChecklist } from '@/components/deployment/FinalLaunchChecklist';
import { AuthErrorRecovery } from "./components/auth/AuthErrorRecovery";
import { AuthErrorBoundary } from "./components/auth/AuthErrorBoundary";
import { BundleErrorFallback } from "./components/BundleErrorFallback";
import { ErrorBoundary } from "react-error-boundary";
import { MetaTags } from '@/components/seo/MetaTags';
import { initializeProductionOptimizations } from '@/utils/productionOptimizer';
import { initializePerformanceOptimizations } from '@/utils/performanceOptimizations';
import { initializeJobsOptimizations } from '@/utils/jobsPerformanceOptimizer';
import { ReactErrorBoundary } from './components/error/ReactErrorBoundary';
import { initReferralCapture } from '@/utils/referralTracker';
import { InstallPrompt, InstallButton } from '@/components/pwa/InstallPrompt';
import { IOSInstallPrompt } from '@/components/pwa/IOSInstallPrompt';
import { ChromePWAPrompt } from '@/components/pwa/ChromePWAPrompt';
import { CopilotProvider } from "@/components/ai/CopilotProvider";
import { SafeRealtimeProvider } from "@/components/realtime/SafeRealtimeProvider";
import { SitemapRedirect } from "@/components/seo/SitemapRedirect";
import ProfileUrlRedirect from "@/components/profile/ProfileUrlRedirect";
import UniversalProfileRouteHandler from "@/components/profile/UniversalProfileRouteHandler";
import FastPassportRedirect from "@/components/passport/FastPassportRedirect";
import { EnhancedSEODemoWrapper } from "@/components/seo/EnhancedSEODemoWrapper";
import { RouteErrorBoundary } from "@/components/shared/RouteErrorBoundary";
const JobDetails = lazy(() => import("@/pages/jobs/JobDetails"));
const JobApply = lazy(() => import("@/pages/jobs/JobApply"));
const Blog = lazy(() => import("@/pages/Blog"));
const BlogPost = lazy(() => import("@/pages/BlogPost"));
const BlogRedirect = lazy(() => import("@/pages/BlogRedirect"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const ResourceDetail = lazy(() => import("@/pages/resources/ResourceDetail"));
const SlugProfile = lazy(() => import("@/pages/SlugProfile"));
const SocialMarketingDashboard = lazy(() => import("@/pages/admin/SocialMarketingDashboard"));
const SocialContentStudio = lazy(() => import("@/pages/admin/SocialContentStudio"));
const SocialMarketingCalendar = lazy(() => import("@/pages/admin/SocialMarketingCalendar"));
const UDXDiscoveryDashboard = lazy(() => import("@/pages/discovery/UDXDiscoveryDashboard"));
import { UDXSuperAdminGuard } from "@/components/auth/UDXSuperAdminGuard";
const BenchmarkResultsPage = lazy(() => import("@/pages/BenchmarkResultsPage"));
const GrowthControlPlane = lazy(() => import("@/pages/growth/GrowthControlPlane"));
const DailyGrowthDashboard = lazy(() => import("@/components/admin/DailyGrowthDashboard"));
const RewardLiabilityDashboard = lazy(() => import("@/components/admin/RewardLiabilityDashboard"));
const CandidateGrowthPage = lazy(() => import("@/pages/CandidateGrowthPage"));
const GlobalJobsAutomationCenter = lazy(() => import("@/pages/admin/GlobalJobsAutomationCenter"));
import { ReferAndEarnRedirect } from "@/navigation/referralRoutes";
const ProSubscription = lazy(() => import("@/pages/pro/ProSubscription").then(m => ({ default: m.default || m.ProSubscription })));
const ProSubscriptionPolicy = lazy(() => import("@/pages/pro/ProSubscriptionPolicy"));
const JobPost = lazy(() => import('@/pages/jobs/JobPost'));
const JobPostAI = lazy(() => import('@/pages/employer/jobs/JobPostAI'));
const JobPostPreview = lazy(() => import('@/pages/employer/jobs/JobPostPreview'));
const JobPostSuccess = lazy(() => import('@/pages/employer/jobs/JobPostSuccess'));
const JobsManage = lazy(() => import('@/pages/jobs/Manage'));
const SavedJobs = lazy(() => import('@/pages/jobs/SavedJobs'));
const MyApplications = lazy(() => import('@/pages/jobs/MyApplications'));
const AppliedJobs = lazy(() => import('@/pages/jobs/AppliedJobs'));
const JobAlerts = lazy(() => import('@/pages/jobs/Alerts'));
const JobAnalytics = lazy(() => import('@/pages/jobs/Analytics'));
const JobCategories = lazy(() => import('@/pages/jobs/JobCategories'));
const JobCompaniesPage = lazy(() => import('@/pages/jobs/Companies'));
const JobRecommendations = lazy(() => import('@/pages/jobs/Recommendations'));
const SmartApply = lazy(() => import('@/pages/jobs/SmartApply'));
const RecruiterLandingPage = lazy(() => import('@/pages/recruiters/RecruiterLandingPage'));
const UnsubscribePage = lazy(() => import('@/pages/email/UnsubscribePage'));
const DirectoryHubPage = lazy(() => import('@/pages/directory/DirectoryHubPage'));
const IndiaTechSalaryReport2026 = lazy(() => import('@/pages/benchmarks/IndiaTechSalaryReport2026'));
const Tier2CityJobsIndex2026 = lazy(() => import('@/pages/benchmarks/Tier2CityJobsIndex2026'));
const EmbedDirectoryPage = lazy(() => import('@/pages/embed/EmbedDirectoryPage'));
const EmbedStandaloneView = lazy(() => import('@/pages/embed/EmbedStandaloneView'));
const EmbedDistributionAdmin = lazy(() => import('@/pages/admin/EmbedDistributionAdmin'));
const EmbedGrowthCampaignDashboard = lazy(() => import('@/pages/admin/EmbedGrowthCampaignDashboard'));
const PeerEndorsementPage = lazy(() => import('@/pages/passport/PeerEndorsementPage'));
const ReferralShortlinkRedirect = lazy(() => import('@/components/referral/ReferralShortlinkRedirect'));

import { GoogleAnalytics } from "./components/analytics/GoogleAnalytics";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AdminLayout } from "./components/admin/AdminLayout";
import { PublicAccessGuard } from "./components/auth/PublicAccessGuard";
import { EmployerAccessGuard } from "./components/employer/EmployerAccessGuard";
import { GoogleOneTapLogin } from "./components/auth/GoogleOneTapLogin";
import { useOptimizedAuth } from "./hooks/useOptimizedAuth";
import { SilentAuthHandler } from "./components/auth/SilentAuthHandler";
import { MobileAppInitializer } from "./components/MobileAppInitializer";
import { MobileAppWrapper } from "./components/mobile/MobileAppWrapper";

// ── Lazy-loaded page chunks ────────────────────────────────────────────────
// Each lazy() call creates a separate JS chunk that is only downloaded when
// the user actually navigates to that route. Zero impact on URLs / UI / data.
const ResumeNew                       = lazy(() => import('./pages/resume/ResumeNew'));
const UnifiedResumeHub                = lazy(() => import('./pages/resume/UnifiedResumeHub'));
const UnifiedResumeBuilder            = lazy(() => import('./pages/resume/UnifiedResumeBuilder'));
const UnifiedUploadPage               = lazy(() => import('./pages/resume/UnifiedUploadPage'));
const SharedScoreView                 = lazy(() => import('./pages/resume/SharedScoreView'));
const BatchScreening                  = lazy(() => import('./pages/colleges/BatchScreening'));
const MyResumes                       = lazy(() => import('./pages/resume/MyResumes'));
const ATSChecker                      = lazy(() => import('./pages/resume/ATSChecker'));
const CoverLetterStudio               = lazy(() => import('./pages/resume/CoverLetterStudio'));
const InterviewPrepSuite              = lazy(() => import('./pages/resume/InterviewPrepSuite'));
const ResumeAnalytics                 = lazy(() => import('./pages/resume/ResumeAnalytics'));
const LegacyRouteRedirect             = lazy(() => import('./components/resume/LegacyRouteRedirect').then(m => ({ default: m.LegacyRouteRedirect })));
const Tools                           = lazy(() => import('./pages/Tools'));
const SEODashboard                    = lazy(() => import('./pages/SEODashboard'));
const PublicResumeBuilder             = lazy(() => import('./pages/tools/PublicResumeBuilder'));
const PublicJobSearch                 = lazy(() => import('./pages/tools/PublicJobSearch'));
const PublicMarketInsights            = lazy(() => import('./pages/tools/PublicMarketInsights'));
const CareerInsightsPage              = lazy(() => import('./pages/CareerInsightsPage'));
const CareerAnalyticsPage             = lazy(() => import('./pages/learning/CareerAnalytics'));
const PublicInterviewPrep             = lazy(() => import('./pages/tools/PublicInterviewPrep'));
const ResumeChecker                   = lazy(() => import('./pages/tools/ResumeChecker'));
const CoverLetterGenerator            = lazy(() => import('./pages/tools/CoverLetterGenerator'));
const InterviewPrep                   = lazy(() => import('./pages/tools/InterviewPrep'));
const ProfileOptimizer                = lazy(() => import('./pages/tools/ProfileOptimizer').then(m => ({ default: m.ProfileOptimizer })));
const SalaryAnalyzer                  = lazy(() => import('./pages/tools/SalaryAnalyzer'));
const SkillAssessor                   = lazy(() => import('./pages/tools/SkillAssessor'));
const SkillAssessmentEngine           = lazy(() => import('./pages/tools/SkillAssessmentEngine'));
const JobMatcher                      = lazy(() => import('./pages/tools/JobMatcher'));
const ResumeTemplates                 = lazy(() => import('./pages/ResumeTemplates'));
const ResumeEdit                      = lazy(() => import('./pages/resume/ResumeEditorPage').then(m => ({ default: m.ResumeEditorPage })));
const ResumeBuilderV2                 = lazy(() => import('./pages/resume/ResumeBuilderV2'));
const ResumeOptimizer                 = lazy(() => import('./pages/tools/ResumeOptimizer'));
const ResumeTailorTool                = lazy(() => import('./pages/tools/ResumeTailorTool'));
const RoleFitEvaluator                = lazy(() => import('./pages/tools/RoleFitEvaluator'));
const MockInterviewSimulator          = lazy(() => import('./pages/tools/MockInterviewSimulator'));
const UnifiedDashboard                = lazy(() => import('./pages/UnifiedDashboard'));
const MobileReelsPage                 = lazy(() => import('./pages/MobileReelsPage'));
const MobilePassport                  = lazy(() => import('./pages/mobile/MobilePassport').then(m => ({ default: m.MobilePassport })));
const MobileJobs                      = lazy(() => import('./pages/mobile/MobileJobs'));
const Index                           = lazy(() => import('@/pages/Index'));
const RegionalMarketHub               = lazy(() => import('./pages/RegionalMarketHub'));
const UserManagement                  = lazy(() => import('@/pages/admin/UserManagement'));
const ResumeStudioProduct             = lazy(() => import('@/components/products/ResumeStudioProduct').then(m => ({ default: m.ResumeStudioProduct })));
const JobMatchProduct                 = lazy(() => import('@/components/products/JobMatchProduct').then(m => ({ default: m.JobMatchProduct })));
const JobDetailPage                   = lazy(() => import('@/components/products/jobmatch/JobDetailPage').then(m => ({ default: m.JobDetailPage })));
const JobSubdomainRedirect            = lazy(() => import('@/components/jobs/JobSubdomainRedirect'));
const ProgrammaticJobsHub             = lazy(() => import('@/pages/seo/jobs/ProgrammaticJobsHub'));
import { JobSlugOrRoleCityRoute, IndustryLevelOrRoleCityRoute } from '@/components/jobs/JobSlugOrRoleCityRoute';
const CompanyRecruitmentHub             = lazy(() => import('./pages/companies/CompanyRecruitmentHub'));
const CtcInHandCalculatorPage           = lazy(() => import('./pages/seo/CtcInHandCalculatorPage'));
import { SalarySlugOrGuideRoute } from '@/components/salary/SalarySlugOrGuideRoute';
const InternationalJobLandingPage     = lazy(() => import('@/components/products/jobmatch/InternationalJobLandingPage').then(m => ({ default: m.InternationalJobLandingPage })));
const PayScaleProduct                 = lazy(() => import('@/components/products/PayScaleProduct').then(m => ({ default: m.PayScaleProduct })));
const CampusOSProduct                 = lazy(() => import('@/components/products/CampusOSProduct').then(m => ({ default: m.CampusOSProduct })));
const SarkariHubProduct               = lazy(() => import('@/components/products/SarkariHubProduct').then(m => ({ default: m.SarkariHubProduct })));
const CAPracticeProduct             = lazy(() => import('@/components/products/CAPracticeProduct').then(m => ({ default: m.CAPracticeProduct })));
const LegalPracticeProduct           = lazy(() => import('@/components/products/LegalPracticeProduct').then(m => ({ default: m.LegalPracticeProduct })));
const ProfessionalServicesProduct    = lazy(() => import('@/components/products/ProfessionalServicesProduct').then(m => ({ default: m.ProfessionalServicesProduct })));
const LocalTestingDashboard         = lazy(() => import('@/pages/LocalTestingDashboard').then(m => ({ default: m.LocalTestingDashboard })));
const SoloFounderCommandCenter        = lazy(() => import('@/pages/admin/SoloFounderCommandCenter'));
const CentralBillingDashboard         = lazy(() => import('@/pages/billing/CentralBillingDashboard').then(m => ({ default: m.CentralBillingDashboard })));
const RevenueCommandCenter            = lazy(() => import('@/pages/admin/RevenueCommandCenter').then(m => ({ default: m.RevenueCommandCenter })));
const PassportAcquisitionLanding     = lazy(() => import('@/pages/passport/components/PassportAcquisitionLanding').then(m => ({ default: m.PassportAcquisitionLanding })));
const SkillPodsProduct                 = lazy(() => import('@/components/products/SkillPodsProduct').then(m => ({ default: m.SkillPodsProduct })));
const CareerPathfinderProduct          = lazy(() => import('@/components/products/CareerPathfinderProduct').then(m => ({ default: m.CareerPathfinderProduct })));
const TalentDatabase                  = lazy(() => import('@/pages/admin/TalentDatabase'));
const SecurityCenter                  = lazy(() => import('@/pages/admin/SecurityCenter'));
const ProductRequirementDocument      = lazy(() => import('@/pages/admin/ProductRequirementDocument'));
const AdminScrapedJobApplications     = lazy(() => import('@/components/admin/AdminScrapedJobApplications').then(m => ({ default: m.AdminScrapedJobApplications })));
const EdgeFunctionsMonitor            = lazy(() => import('@/pages/admin/EdgeFunctionsMonitor'));
const SupabaseEfficiencyDashboard     = lazy(() => import('@/components/admin/SupabaseEfficiencyDashboard'));
const NewsManagement                  = lazy(() => import('@/pages/admin/NewsManagement'));
const EmailAutomation                 = lazy(() => import('@/pages/admin/EmailAutomation'));
const PopulateCoursesAdmin            = lazy(() => import('@/pages/admin/PopulateCoursesAdmin'));
const NewsPage                        = lazy(() => import('@/pages/NewsPage'));
const AIServicesPage                  = lazy(() => import('@/pages/AIServicesPage'));
const JobsByRole                      = lazy(() => import('@/pages/seo/JobsByRole'));
const JobsByLocation                  = lazy(() => import('@/pages/seo/JobsByLocation'));
const JobsBySkill                     = lazy(() => import('@/pages/seo/JobsBySkill'));
const IndustryJobs                    = lazy(() => import('@/pages/seo/IndustryJobs'));
const CareerVersePage                 = lazy(() => import('./pages/CareerVersePage'));
const PrivacyPolicy                   = lazy(() => import('./pages/PrivacyPolicy'));
const Terms                           = lazy(() => import('./pages/auth/Terms'));
const AuthPage                        = lazy(() => import('@/pages/auth/AuthPage').then(m => ({ default: m.AuthPage })));
const Platform                        = lazy(() => import('./pages/Platform'));
const DebugPage                       = lazy(() => import('./pages/DebugPage'));
const SystemDiagnostics               = lazy(() => import('./pages/SystemDiagnostics'));
const AllProvidersPage                = lazy(() => import('./pages/learning/AllProvidersPage'));
const ProviderPage                    = lazy(() => import('./pages/learning/ProviderPage'));
const CareerPassportDashboard         = lazy(() => import('./pages/passport/CareerPassportDashboard'));
const PassportLayout                  = lazy(() => import('./pages/passport/PassportLayout'));
const PublicPassport                  = lazy(() => import('./pages/passport/PublicPassport'));
const ProofRedirect                   = lazy(() => import('./pages/passport/components/ProofRedirect'));
const CVDatabase                      = lazy(() => import('@/components/employer/CVDatabase').then(m => ({ default: m.CVDatabase })));
const VideoCall                       = lazy(() => import('@/components/realtime/VideoCall').then(m => ({ default: m.VideoCall })));
const RealTimeChat                    = lazy(() => import('@/components/realtime/RealTimeChat').then(m => ({ default: m.RealTimeChat })));
const NetworkMainPage                 = lazy(() => import('./pages/Network'));
const AffiliatePage                   = lazy(() => import('./pages/AffiliatePage'));
const CommunitiesPage                 = lazy(() => import('./pages/network/Communities'));
const MessagesPage                    = lazy(() => import('./pages/network/Messages'));
const NotificationsPage               = lazy(() => import('./pages/NotificationsPage'));
const PeopleDirectoryPage             = lazy(() => import('./pages/network/People'));
const LiveEvent                       = lazy(() => import('@/components/realtime/LiveEvent').then(m => ({ default: m.LiveEvent })));
const UserProfile                     = lazy(() => import('./pages/UserProfile'));
const AIAgentDashboard                = lazy(() => import('./pages/ai/AIAgentDashboard'));
const AICareerIntelligence            = lazy(() => import('./pages/AICareerIntelligence'));
const AICareerHub                     = lazy(() => import('./pages/AICareerHub'));
const CareerDashboard                 = lazy(() => import('./pages/CareerDashboard'));
const SkillsGap                       = lazy(() => import('./pages/career-map/SkillsGap'));
const CareerRoadmapGenerator          = lazy(() => import('./components/career/CareerRoadmapGenerator'));
const CareerGoals                     = lazy(() => import('./pages/CareerGoals'));
const SEOSuite                        = lazy(() => import('./pages/SEOSuite'));
const AIEnhancement                   = lazy(() => import('./pages/resume/AIEnhancement'));
const QRNetworking                    = lazy(() => import('./pages/QRNetworking'));
const CareerIntelligenceDashboard     = lazy(() => import('./pages/CareerIntelligenceDashboard'));
const InstantNetworkingSystem         = lazy(() => import('./pages/InstantNetworkingSystem'));
const SkillsVerificationCenter        = lazy(() => import('./pages/SkillsVerificationCenter').then(m => ({ default: m.SkillsVerificationCenter })));
const JobMatchGPTPage                 = lazy(() => import('./pages/JobMatchGPTPage'));
const DynamicAchievementSystem        = lazy(() => import('./pages/DynamicAchievementSystem'));
const GamificationCenter              = lazy(() => import('./pages/GamificationCenter'));
const TalentXcelCore                  = lazy(() => import('./pages/TalentXcelCore'));
const NavigatorPage                   = lazy(() => import('./pages/ai/NavigatorPage'));
const TalentBeacon                    = lazy(() => import('./pages/jobs/TalentBeacon'));
const InteractiveCareerRoadmapBuilder = lazy(() => import('./pages/InteractiveCareerRoadmapBuilder'));
const Services                        = lazy(() => import('./pages/Services'));
const ServicesMarketplacePage         = lazy(() => import('./pages/ServicesMarketplacePage'));
const ProviderDashboard               = lazy(() => import('./pages/ProviderDashboard'));
const CompletedCareerIntelligenceSystem = lazy(() => import('./pages/CompletedCareerIntelligenceSystem').then(m => ({ default: m.CompletedCareerIntelligenceSystem })));
const AdminVideoManager               = lazy(() => import('./pages/AdminVideoManager'));
const CourseManagementPage            = lazy(() => import('./pages/admin/CourseManagementPage'));
const CompanyOSLayout                 = lazy(() => import('./pages/company-os/CompanyOSLayout'));
const CEODashboard                    = lazy(() => import('./pages/company-os/CEODashboard'));
const CompanyPublicProfile            = lazy(() => import('./pages/companies/CompanyPublicProfile'));
const PublicPostPage                  = lazy(() => import('./pages/posts/PublicPostPage'));
const PublicNetworkDiscoveryHub       = lazy(() => import('./pages/network/PublicNetworkDiscoveryHub'));
const TopicHubPage                    = lazy(() => import('./pages/topics/TopicHubPage'));
const ServiceLandingPage              = lazy(() => import('./pages/services/ServiceLandingPage'));
const DecisionQueue                   = lazy(() => import('./pages/company-os/DecisionQueue'));
const CompanyOSEngineering            = lazy(() => import('./pages/company-os/Engineering'));
const CompanyOSSales                  = lazy(() => import('./pages/company-os/Sales'));
const CompanyOSMarketing              = lazy(() => import('./pages/company-os/Marketing'));
const CompanyOSHR                     = lazy(() => import('./pages/company-os/HR'));
const CompanyOSFinance                = lazy(() => import('./pages/company-os/Finance'));
const CourseDetail                    = lazy(() => import('./pages/learning/CourseDetail'));
const CoursePlayer                    = lazy(() => import('./pages/learning/CoursePlayer'));
const Communication                   = lazy(() => import('./pages/Communication'));
const JobsLandingPage                 = lazy(() => import('@/pages/seo/jobs/JobsLandingPage').then(m => ({ default: m.JobsLandingPage })));
const JobsByRoleCity                  = lazy(() => import('@/pages/seo/jobs/JobsByRoleCity').then(m => ({ default: m.JobsByRoleCity })));
const JobsByRoleExperienceCity        = lazy(() => import('@/pages/seo/jobs/JobsByRoleExperienceCity').then(m => ({ default: m.JobsByRoleExperienceCity })));
const JobsByRoleIndustryCity          = lazy(() => import('@/pages/seo/jobs/JobsByRoleIndustryCity').then(m => ({ default: m.JobsByRoleIndustryCity })));
const JobsByRoleSkillCityLevel        = lazy(() => import('@/pages/seo/jobs/JobsByRoleSkillCityLevel').then(m => ({ default: m.JobsByRoleSkillCityLevel })));
const JobsByRoleSalaryCity            = lazy(() => import('@/pages/seo/jobs/JobsByRoleSalaryCity').then(m => ({ default: m.JobsByRoleSalaryCity })));
const JobsByRemoteRoleCity            = lazy(() => import('@/pages/seo/jobs/JobsByRemoteRoleCity').then(m => ({ default: m.JobsByRemoteRoleCity })));
const JobsByCompanyRoleCity           = lazy(() => import('@/pages/seo/jobs/JobsByCompanyRoleCity').then(m => ({ default: m.JobsByCompanyRoleCity })));
const CompanyRoleJobsPage             = lazy(() => import('./pages/companies/CompanyRoleJobsPage'));
const JobCategoryPage                 = lazy(() => import('@/pages/seo/JobCategoryPage'));
const JobLocationPage                 = lazy(() => import('@/pages/seo/JobLocationPage'));
const GlobalEmployerAcquisition       = lazy(() => import('./pages/employers/GlobalEmployerAcquisition'));
const MultiLocationJobComposer        = lazy(() => import('./components/jobs/MultiLocationJobComposer'));
const AboutTalentXcelAI                = lazy(() => import('./pages/about/AboutTalentXcelAI'));
const EmployerInterviewSchedule       = lazy(() => import('./pages/employer/interview/InterviewSchedule'));

const CareerPlatformShowcasePage = lazy(() => import("./pages/CareerPlatformShowcase"));
const Jobs1 = lazy(() => import("./pages/Jobs1"));
const GlobalPrograms = lazy(() => import('./pages/colleges/GlobalPrograms'));
const Scholarships = lazy(() => import('./pages/colleges/Scholarships'));
const CareerPathway = lazy(() => import('./pages/colleges/CareerPathway'));
const Colleges = lazy(() => import('./pages/Colleges'));
const CollegeDetail = lazy(() => import('./pages/colleges/CollegeDetail'));
const CollegeComparePage = lazy(() => import('./pages/colleges/CollegeComparePage'));
const DirectoryIndex = lazy(() => import('./pages/directory/DirectoryIndex'));
const CollegesAzDirectory = lazy(() => import('./pages/directory/CollegesAzDirectory'));
const SalariesRoleDirectory = lazy(() => import('./pages/directory/SalariesRoleDirectory'));
const JobsCityDirectory = lazy(() => import('./pages/directory/JobsCityDirectory'));
const RankingsHub = lazy(() => import('./pages/claim1/RankingsHub'));
const LeaderboardPage = lazy(() => import('./pages/claim1/LeaderboardPage'));
const CompanyRankingProfile = lazy(() => import('./pages/claim1/CompanyRankingProfile'));
const WatchPage = lazy(() => import('./pages/claim1/WatchPage'));
const CommandCenter = lazy(() => import('./pages/CommandCenter'));
const TalentScorePage = lazy(() => import('./pages/TalentScorePage'));
const GovernmentJobs = lazy(() => import('./pages/GovernmentJobs'));
const GovernmentJobDetail = lazy(() => import('./pages/GovernmentJobDetail'));
const GovernmentSourcesAdmin = lazy(() => import('./pages/admin/GovernmentSources'));
const GlobalJobsDashboard = lazy(() => import('./pages/admin/globalJobs/GlobalJobsDashboard'));
const LearningHub = lazy(() => import('@/pages/LearningHub'));
const AllCourses = lazy(() => import('@/pages/learning/AllCourses'));
const AggregatedCourseDetail = lazy(() => import('@/pages/learning/AggregatedCourseDetail'));
const LearningPathsPage = lazy(() => import('@/pages/learning/LearningPathsPage'));
const Certificates = lazy(() => import('@/pages/learning/Certificates'));
const SalaryGuidePage = lazy(() => import('./pages/seo/SalaryGuidePage'));
const InterviewQuestionsPage = lazy(() => import('@/pages/seo/InterviewQuestionsPage').then(m => ({ default: m.InterviewQuestionsPage })));
const Companies = lazy(() => import('./pages/Companies'));
const SubdomainLandingPage = lazy(() => import('./components/landing/SubdomainLandingPage'));

const RedundantSuffixRedirect: React.FC<{ target: string }> = ({ target }) => {
  const location = useLocation();
  return <Navigate to={target + location.search} replace />;
};

const FeedRedirectHandler: React.FC = () => {
  const [searchParams] = useSearchParams();
  const postId = searchParams.get('post') || searchParams.get('id');
  if (postId) {
    return <Navigate to={'/posts/' + encodeURIComponent(postId)} replace />;
  }
  return <Navigate to="/network" replace />;
};

const FeedParamRedirect: React.FC = () => {
  const { postId } = useParams<{ postId?: string }>();
  if (postId) {
    return <Navigate to={'/posts/' + encodeURIComponent(postId)} replace />;
  }
  return <Navigate to="/network" replace />;
};


import { getCurrentUniverse } from '@/config/domainArchitecture';

// ── Infrastructure imports (kept static — tiny, needed on every page) ─────
import { turboCore } from "@/utils/turboCore";
import { advancedPerformanceMonitor } from "@/utils/advancedPerformanceMonitor";
import { ConnectionStatusIndicator } from "@/components/realtime/ConnectionStatusIndicator";
import { MobileStatusBar } from "@/components/mobile/MobileStatusBar";
import { PhaseInitializer } from "@/components/PhaseInitializer";
import { communicationRoutes } from "./navigation/communicationRoutes";
import { claim1Routes } from "./navigation/claim1Routes";
import { JobsPage } from "@/components/performance/LazyRoutes";

// Create query client configured for optimal performance & minimal Supabase egress
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes cache TTL - eliminates redundant API egress
      refetchInterval: false, // No global auto-polling - prevents exceeding Supabase bandwidth
      refetchIntervalInBackground: false,
      refetchOnWindowFocus: false, // Don't burn egress on tab focus
      refetchOnReconnect: false, // Prevent thundering herd re-query storms on reconnect
      retry: 1,
      gcTime: 30 * 60 * 1000,
      networkMode: 'online',
    },
    mutations: {
      retry: 1,
      networkMode: 'online',
    },
  },
});

const App = () => {
  // Minimal initialization - defer everything non-critical
  useEffect(() => {
    // Apply color scheme synchronously (critical for avoiding flash)
    try {
      const savedColorScheme = localStorage.getItem('colorScheme');
      if (savedColorScheme) {
        document.documentElement.setAttribute('data-color-scheme', savedColorScheme);
      }
    } catch {}

    // Initialize 30-day referral campaign capture
    initReferralCapture().catch(() => {});

    // Defer ALL optimizations to after initial paint
    setTimeout(() => {
      try {
        const startTime = performance.now();
        
        // Initialize turbo core
        if (turboCore?.init) turboCore.init();

        // Defer everything else to idle time
        const idleCallback = window.requestIdleCallback || ((cb) => setTimeout(cb, 1));
        idleCallback(() => {
          initializePerformanceOptimizations();
          // Optimized: Deferred jobs prefetching from global root to /jobs route to conserve Disk I/O budget
          
          import('@/utils/routePreloader').then(({ enableRoutePreloading }) => {
            enableRoutePreloading();
          });

          import('@/hooks/usePredictivePreloading').then(() => {
            console.log('🤖 SI-powered performance features initialized');
          });

          advancedPerformanceMonitor.trackRouteChange('/', startTime);
        });
      } catch (error) {
        console.warn('App initialization error:', error);
      }
    }, 0);
  }, []);

  // Resolve active Product Universe for multi-domain architecture
  const currentUniverse = getCurrentUniverse();

  return (
    <ErrorBoundary FallbackComponent={BundleErrorFallback}>
      <QueryClientProvider client={queryClient}>
        <HelmetProvider>
          <BrowserRouter>
            <TopLoadingBar />
            <ScrollRestoration />
            <GoogleAnalytics measurementId="G-CMYNTTNT56" />
            <OptimizedAuthProvider>
                          <GoogleOneTapLogin autoSelect={false} requireValueTrigger={true} />
              <VoicePlayerProvider>
              <NotificationProvider>
              <Suspense fallback={<PageFallbackSkeleton />}>
                  <SafeRealtimeProvider showToasts={false}>
                     <CopilotProvider>
                        <TooltipProvider>
                          <PhaseInitializer />
                         <div className="min-h-screen flex flex-col w-full max-w-full overflow-x-hidden">
                        {currentUniverse === 'CORE' && <Navbar />}
                        <main className="flex-1 w-full max-w-full overflow-x-hidden flex flex-col">
                          <Suspense fallback={<PageFallbackSkeleton />}>
                            <RouteTransition>
                              <Routes>
                                {/* Final Launch Checklist Route */}
                                <Route path="/launch/final" element={
                                  <ProtectedRoute>
                                    <AdminLayout>
                                      <div className="p-6">
                                        <FinalLaunchChecklist />
                                      </div>
                                    </AdminLayout>
                                  </ProtectedRoute>
                                } />
                                
                                  {/* ── Multi-Domain Universe Entry Routes (Active when visited via dedicated product subdomain or Core) ── */}
                                  {currentUniverse === 'CORE' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<PageFallbackSkeleton />}><Index /></Suspense>} />
                                    </>
                                  )}

                                  {currentUniverse === 'JOBS' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div>Loading JobMatch OS...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/jobs" element={<Suspense fallback={<div>Loading Jobs...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/post" element={<Suspense fallback={<div>Loading Job Composer...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/post-job" element={<Suspense fallback={<div>Loading Job Composer...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/hire" element={<Suspense fallback={<div>Loading Employer Workspace...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/manage" element={<Suspense fallback={<div>Loading Job Manager...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/tracker" element={<Suspense fallback={<div>Loading Application Tracker...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/applications" element={<Suspense fallback={<div>Loading Applications...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/applied" element={<Suspense fallback={<div>Loading Applications...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/saved" element={<Suspense fallback={<div>Loading Saved Jobs...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/talent" element={<Suspense fallback={<div>Loading Talent Search...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/candidates" element={<Suspense fallback={<div>Loading Candidates...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/match" element={<Suspense fallback={<div>Loading AI Match...</div>}><JobMatchProduct /></Suspense>} />
                                      <Route path="/interview-prep" element={<Suspense fallback={<div>Loading Interview Prep...</div>}><JobMatchProduct /></Suspense>} />

                                      {/* City & Location Hubs - Must precede :slugOrId wildcard */}
                                      <Route path="/bangalore" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/bengaluru" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/mumbai" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/delhi" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/delhi-ncr" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/hyderabad" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/chennai" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/pune" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/varanasi" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/noida" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/gurgaon" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/gurugram" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/lucknow" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/kolkata" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/ahmedabad" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/chandigarh" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/jaipur" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/kochi" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/coimbatore" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/indore" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/bhopal" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/patna" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/nagpur" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/surat" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/vadodara" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/visakhapatnam" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/locations/:location" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                                      <Route path="/jobs/locations/:location" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />

                                      {/* Role & Experience Matrix */}
                                      <Route path="/:role/:city" element={<Suspense fallback={<div>Loading...</div>}><JobsByRoleCity /></Suspense>} />
                                      <Route path="/:role/:experience/:city" element={<Suspense fallback={<div>Loading...</div>}><JobsByRoleExperienceCity /></Suspense>} />
                                      <Route path="/:role/:experience/:country/:city" element={<Suspense fallback={<div>Loading...</div>}><JobsByRoleExperienceCity /></Suspense>} />

                                      {/* Company Role Pages */}
                                      <Route path="/company/salesforce/jobs/data-engineer" element={<Navigate to="/career-insights" replace />} />
                                      <Route path="/company/:company/jobs/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                                      <Route path="/company/:company/jobs" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                                      <Route path="/top-companies/:company/:role/:city" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                                      <Route path="/top-companies/:company/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />

                                      {/* Specific & Wildcard Job Details (Strictly AFTER city and role hubs) */}
                                      {/* International Curated Regional Hubs (Phase 5 SEO Routes) */}
                                      <Route path="/jobs/data-analyst-dubai-uae" element={<Suspense fallback={<div>Loading Hub...</div>}><InternationalJobLandingPage hubId="data-analyst-dubai-uae" /></Suspense>} />
                                      <Route path="/jobs/software-engineer-abu-dhabi-uae" element={<Suspense fallback={<div>Loading Hub...</div>}><InternationalJobLandingPage hubId="software-engineer-abu-dhabi-uae" /></Suspense>} />
                                      <Route path="/jobs/cloud-engineer-riyadh-saudi-arabia" element={<Suspense fallback={<div>Loading Hub...</div>}><InternationalJobLandingPage hubId="cloud-engineer-riyadh-saudi-arabia" /></Suspense>} />
                                      <Route path="/jobs/data-analyst-remote-usa" element={<Suspense fallback={<div>Loading Hub...</div>}><InternationalJobLandingPage hubId="data-analyst-remote-usa" /></Suspense>} />
                                      <Route path="/jobs/software-engineer-remote-us" element={<Suspense fallback={<div>Loading Hub...</div>}><InternationalJobLandingPage hubId="software-engineer-remote-us" /></Suspense>} />

                                      <Route path="/jobs/:slugOrId" element={<Suspense fallback={<div>Loading Job...</div>}><JobSubdomainRedirect /></Suspense>} />
                                      <Route path="/job/:slugOrId" element={<Suspense fallback={<div>Loading Job...</div>}><JobSubdomainRedirect /></Suspense>} />
                                      <Route path="/:slugOrId" element={<Suspense fallback={<div>Loading Job...</div>}><JobSubdomainRedirect /></Suspense>} />
                                    </>
                                  )}

                                  {currentUniverse === 'LEARNING' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold">Loading SkillPods...</div>}><SkillPodsProduct /></Suspense>} />
                                      <Route path="/learning" element={<RedundantSuffixRedirect target="/" />} />
                                      <Route path="/hub" element={<Suspense fallback={null}><LearningHub /></Suspense>} />
                                      <Route path="/courses" element={<Suspense fallback={null}><AllCourses /></Suspense>} />
                                      <Route path="/courses/:id" element={<Suspense fallback={null}><AggregatedCourseDetail /></Suspense>} />
                                      <Route path="/course/:slug" element={<Suspense fallback={null}><AggregatedCourseDetail /></Suspense>} />
                                      <Route path="/learning/course/:slug" element={<Suspense fallback={null}><AggregatedCourseDetail /></Suspense>} />
                                      <Route path="/paths" element={<Suspense fallback={null}><LearningPathsPage /></Suspense>} />
                                      <Route path="/paths/:id" element={<Suspense fallback={null}><AggregatedCourseDetail /></Suspense>} />
                                      <Route path="/certificates" element={<Suspense fallback={null}><Certificates /></Suspense>} />
                                      <Route path="/providers" element={<Suspense fallback={null}><AllProvidersPage /></Suspense>} />
                                      <Route path="/providers/:slug" element={<Suspense fallback={null}><ProviderPage /></Suspense>} />
                                      {/* Consolidate duplicate college routes to authoritative colleges domain */}
                                      <Route path="/colleges/*" element={<Navigate to="https://colleges.talentxcel.in/colleges" replace />} />
                                      <Route path="/colleges" element={<Navigate to="https://colleges.talentxcel.in/colleges" replace />} />
                                    </>
                                  )}

                                  {currentUniverse === 'PASSPORT' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold text-slate-300">Loading Career Passport...</div>}><PassportAcquisitionLanding /></Suspense>} />
                                      <Route path="/passport" element={<RedundantSuffixRedirect target="/" />} />
                                      <Route path="/dashboard" element={<Suspense fallback={null}><CareerPassportDashboard /></Suspense>} />
                                      <Route path="/passport/public/:identifier" element={<Suspense fallback={null}><PublicPassport /></Suspense>} />
                                      <Route path="/public/:identifier" element={<Suspense fallback={null}><PublicPassport /></Suspense>} />
                                      <Route path="/section/:section" element={<PassportLayout />} />
                                      <Route path="/proof/:credentialId" element={<ProofRedirect />} />
                                      <Route path="/user/:userId" element={<Suspense fallback={null}><CareerPassportDashboard /></Suspense>} />
                                      <Route path="/legacy" element={<Suspense fallback={null}><CareerPassportDashboard /></Suspense>} />
                                    </>
                                  )}

                                  {currentUniverse === 'GOVERNMENT' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div>Loading SarkariHub...</div>}><SarkariHubProduct /></Suspense>} />
                                      <Route path="/government-jobs" element={<RedundantSuffixRedirect target="/" />} />
                                      <Route path="/government" element={<RedundantSuffixRedirect target="/" />} />
                                      <Route path="/vacancies" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobs /></Suspense>} />
                                      <Route path="/government-jobs/freshers" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobs /></Suspense>} />
                                      <Route path="/government-jobs/exams/:slug" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobs /></Suspense>} />
                                      <Route path="/freshers" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobs /></Suspense>} />
                                      <Route path="/detail/:id" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobDetail /></Suspense>} />
                                      <Route path="/:country" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobs /></Suspense>} />
                                      <Route path="/:country/freshers" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobs /></Suspense>} />
                                    </>
                                  )}

                                  {currentUniverse === 'EMPLOYERS' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Recruiter Workspace...</div>}><RecruiterLandingPage /></Suspense>} />
                                      <Route path="/employer" element={<RedundantSuffixRedirect target="/" />} />
                                      <Route path="/employers" element={<RedundantSuffixRedirect target="/" />} />
                                      <Route path="/recruiters" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Recruiter OS...</div>}><RecruiterLandingPage /></Suspense>} />
                                      <Route path="/companies" element={<Suspense fallback={null}><Companies /></Suspense>} />
                                      <Route path="/company/:slug/careers-2026" element={<Suspense fallback={null}><CompanyRecruitmentHub /></Suspense>} />
                <Route path="/company/:slug/careers" element={<Suspense fallback={null}><CompanyRecruitmentHub /></Suspense>} />
                <Route path="/company/:slug" element={<Suspense fallback={null}><CompanyPublicProfile /></Suspense>} />
                <Route path="/company/salesforce/jobs/data-engineer" element={<Navigate to="/career-insights" replace />} />
                <Route path="/company/:company/jobs-in-:city" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/salaries/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/jobs/freshers/:roleInCity" element={<Suspense fallback={<div>Loading...</div>}><JobsByRoleExperienceCity /></Suspense>} />
                <Route path="/company/:company/jobs/:role/:city" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/jobs/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/jobs" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/salary/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/salary" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/interview" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/jobs/company/:company/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/jobs/top-companies/:company/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/jobs/top-companies/:company" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                                      <Route path="/hire" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Recruiter OS...</div>}><RecruiterLandingPage /></Suspense>} />
                                      <Route path="/staffing" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Recruiter OS...</div>}><RecruiterLandingPage /></Suspense>} />
                                      <Route path="/recruitment" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Recruiter OS...</div>}><RecruiterLandingPage /></Suspense>} />
                                      <Route path="/rpo" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Recruiter OS...</div>}><RecruiterLandingPage /></Suspense>} />
                                      <Route path="/post-job" element={<Suspense fallback={null}><GlobalEmployerAcquisition /></Suspense>} />
                                      <Route path="/talent" element={<Suspense fallback={<div>Loading...</div>}><PeopleDirectoryPage /></Suspense>} />
                                      <Route path="/cv-database" element={<Suspense fallback={null}><EmployerAccessGuard><CVDatabase /></EmployerAccessGuard></Suspense>} />
                                    </>
                                  )}

                                  {currentUniverse === 'COLLEGES' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div>Loading CampusOS...</div>}><CampusOSProduct /></Suspense>} />
                                      <Route path="/colleges" element={<RedundantSuffixRedirect target="/" />} />
                                      <Route path="/directory" element={<Suspense fallback={null}><Colleges /></Suspense>} />
                                      <Route path="/colleges/:id" element={<Suspense fallback={null}><CollegeDetail /></Suspense>} />
                                      <Route path="/colleges/:id/:subTab" element={<Suspense fallback={null}><CollegeDetail /></Suspense>} />
                                      <Route path="/colleges/career-pathway/:role" element={<Suspense fallback={null}><CareerPathway /></Suspense>} />
                                      <Route path="/career-pathway/:role" element={<Suspense fallback={null}><CareerPathway /></Suspense>} />
                                      <Route path="/global-programs" element={<Suspense fallback={null}><GlobalPrograms /></Suspense>} />
                                      <Route path="/global-programs/:slug" element={<Suspense fallback={null}><GlobalPrograms /></Suspense>} />
                                      <Route path="/scholarships" element={<Suspense fallback={null}><Scholarships /></Suspense>} />
                                      <Route path="/pathway" element={<Suspense fallback={null}><CareerPathway /></Suspense>} />
                                      <Route path="/batch" element={<Suspense fallback={<div>Loading...</div>}><BatchScreening /></Suspense>} />
                                      <Route path="/b/:cohortCode" element={<Suspense fallback={<div>Loading...</div>}><BatchScreening /></Suspense>} />
                                      {/* Cross-subdomain navigation safety handlers */}
                                      <Route path="/jobs/*" element={<Navigate to="https://jobs.talentxcel.in/jobs" replace />} />
                                      <Route path="/jobs" element={<Navigate to="https://jobs.talentxcel.in/jobs" replace />} />
                                      <Route path="/resume/*" element={<Navigate to="https://resume.talentxcel.in/resume" replace />} />
                                      <Route path="/resume" element={<Navigate to="https://resume.talentxcel.in/resume" replace />} />
                                      <Route path="/salary/*" element={<Navigate to="https://salary.talentxcel.in/salary" replace />} />
                                      <Route path="/salary" element={<Navigate to="https://salary.talentxcel.in/salary" replace />} />
                                      <Route path="/network/*" element={<Navigate to="https://talentxcel.in/network" replace />} />
                                      <Route path="/network" element={<Navigate to="https://talentxcel.in/network" replace />} />
                                    </>
                                  )}

                                  {currentUniverse === 'CAREERS' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold text-slate-300">Loading Career Pathfinder...</div>}><CareerPathfinderProduct /></Suspense>} />
                                      <Route path="/careers" element={<RedundantSuffixRedirect target="/" />} />
                                      <Route path="/career-map" element={<AICareerHub />} />
                                      <Route path="/careers/:role" element={<CareerRoadmapGenerator />} />
                                      <Route path="/careers/ai-ml-engineer" element={<CareerRoadmapGenerator />} />
                                      <Route path="/ai-ml-engineer" element={<CareerRoadmapGenerator />} />
                                      <Route path="/career-map" element={<AICareerHub />} />
                                      <Route path="/career-map/:role" element={<CareerRoadmapGenerator />} />
                                      <Route path="/ai-career-hub" element={<AICareerHub />} />
                                      <Route path="/career-intelligence" element={<CareerIntelligenceDashboard />} />
                                      <Route path="/career-insights" element={<Suspense fallback={<div>Loading...</div>}><CareerInsightsPage /></Suspense>} />
                                      <Route path="/insights" element={<Suspense fallback={<div>Loading...</div>}><CareerInsightsPage /></Suspense>} />
                                      <Route path="/market-insights" element={<Suspense fallback={<div>Loading...</div>}><PublicMarketInsights /></Suspense>} />
                                      <Route path="/career-platform" element={<CareerPlatformShowcasePage />} />
                                      <Route path="/how-to-become/:role" element={<CareerRoadmapGenerator />} />
                                      <Route path="/roadmap" element={<CareerRoadmapGenerator />} />
                                      <Route path="/skills-assessment" element={<SkillsGap />} />
                                      <Route path="/pricing" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Plans...</div>}><ProSubscription /></Suspense>} />
                                      <Route path="/ca-practice" element={<Suspense fallback={<div>Loading CA PracticeOS...</div>}><CAPracticeProduct /></Suspense>} />
                                      <Route path="/ca" element={<Suspense fallback={<div>Loading CA PracticeOS...</div>}><CAPracticeProduct /></Suspense>} />
                <Route path="/ca-practice" element={<Suspense fallback={<div>Loading CA PracticeOS...</div>}><CAPracticeProduct /></Suspense>} />
                                      <Route path="/legal-practice" element={<Suspense fallback={<div>Loading Legal PracticeOS...</div>}><LegalPracticeProduct /></Suspense>} />
                                      <Route path="/legal" element={<Suspense fallback={<div>Loading Legal PracticeOS...</div>}><LegalPracticeProduct /></Suspense>} />
                <Route path="/legal-practice" element={<Suspense fallback={<div>Loading Legal PracticeOS...</div>}><LegalPracticeProduct /></Suspense>} />
                                      <Route path="/auth/login" element={<Suspense fallback={<div>Loading Sign In...</div>}><AuthPage mode="signin" /></Suspense>} />
                                      <Route path="/auth/register" element={<Suspense fallback={<div>Loading Sign Up...</div>}><AuthPage mode="signup" /></Suspense>} />
                                      <Route path="/login" element={<Suspense fallback={<div>Loading Sign In...</div>}><AuthPage mode="signin" /></Suspense>} />
                                      <Route path="/register" element={<Suspense fallback={<div>Loading Sign Up...</div>}><AuthPage mode="signup" /></Suspense>} />
                                      <Route path="/career-goals" element={<CareerGoals />} />
                                      <Route path="/intelligence" element={<CareerIntelligenceDashboard />} />
                                      <Route path="/platform" element={<CareerPlatformShowcasePage />} />
                                    </>
                                  )}

                                  {currentUniverse === 'SALARY' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading PayScale...</div>}><PayScaleProduct /></Suspense>} />
                                      <Route path="/salary" element={<RedundantSuffixRedirect target="/" />} />
                                      <Route path="/analyzer" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Salary Analyzer...</div>}><SalaryAnalyzer /></Suspense>} />
                                      <Route path="/salary/scenarios" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading What-If Simulator...</div>}><SalaryAnalyzer defaultTab="scenarios" /></Suspense>} />
                                      <Route path="/salary/negotiation" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Negotiation Coach...</div>}><SalaryAnalyzer defaultTab="negotiation" /></Suspense>} />
                                      <Route path="/salary/goals" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Salary Goals...</div>}><SalaryAnalyzer defaultTab="goals" /></Suspense>} />
                                      <Route path="/salary/skills-gap" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Skills Gap...</div>}><SalaryAnalyzer defaultTab="skills-gap" /></Suspense>} />
                                      <Route path="/salary/jobs" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Matching Jobs...</div>}><SalaryAnalyzer defaultTab="jobs" /></Suspense>} />
                                      <Route path="/scenarios" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading What-If Simulator...</div>}><SalaryAnalyzer defaultTab="scenarios" /></Suspense>} />
                                      <Route path="/negotiation" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Negotiation Coach...</div>}><SalaryAnalyzer defaultTab="negotiation" /></Suspense>} />
                                      <Route path="/goals" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Salary Goals...</div>}><SalaryAnalyzer defaultTab="goals" /></Suspense>} />
                                      <Route path="/skills-gap" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Skills Gap...</div>}><SalaryAnalyzer defaultTab="skills-gap" /></Suspense>} />
                                      <Route path="/salary/ctc-to-in-hand-calculator" element={<RouteErrorBoundary name="CTC Calculator"><Suspense fallback={<div>Loading CTC Calculator...</div>}><CtcInHandCalculatorPage /></Suspense></RouteErrorBoundary>} />
                <Route path="/salary/:role" element={<RouteErrorBoundary name="Salary Guide"><SalarySlugOrGuideRoute /></RouteErrorBoundary>} />
                                      <Route path="/salary/:role/:location" element={<RouteErrorBoundary name="Salary Guide"><Suspense fallback={<div>Loading Salary Guide...</div>}><SalaryGuidePage /></Suspense></RouteErrorBoundary>} />
                                      <Route path="/analyzer" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Salary Analyzer...</div>}><SalaryAnalyzer /></Suspense>} />
                                      <Route path="/tools/salary-analyzer" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Salary Analyzer...</div>}><SalaryAnalyzer /></Suspense>} />
                                    </>
                                  )}

                                  {currentUniverse === 'RESUME' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div>Loading ResumeStudio...</div>}><ResumeStudioProduct /></Suspense>} />
                                      <Route path="/resume" element={<RedundantSuffixRedirect target="/" />} />
                                      <Route path="/studio" element={<UnifiedResumeHub />} />
                                      <Route path="/resume/build" element={<UnifiedResumeBuilder />} />
                                      <Route path="/resume/build/:id" element={<UnifiedResumeBuilder />} />
                                      <Route path="/resume/ats-check" element={<ATSChecker />} />
                                      <Route path="/resume/ats-check/:role" element={<ATSChecker />} />
                                      <Route path="/resume/templates" element={<ResumeTemplates />} />
                                      <Route path="/resume/cover-letter" element={<CoverLetterStudio />} />
                                      <Route path="/resume/interview-prep" element={<InterviewPrepSuite />} />
                                      <Route path="/resume/:role/ats-keywords" element={<ATSChecker />} />
                                      <Route path="/tools/ats-checker" element={<ATSChecker />} />
                                      <Route path="/tools/resume-checker" element={<ResumeChecker />} />
                                      <Route path="/upload" element={<UnifiedUploadPage />} />
                                      <Route path="/build" element={<UnifiedResumeBuilder />} />
                                      <Route path="/build/:id" element={<UnifiedResumeBuilder />} />
                                      <Route path="/dashboard" element={<MyResumes />} />
                                      <Route path="/ats-check" element={<ATSChecker />} />
                                      <Route path="/ats-score" element={<Navigate to="/ats-check" replace />} />
                                      <Route path="/free-ats-check" element={<Navigate to="/ats-check" replace />} />
                                      <Route path="/templates" element={<ResumeTemplates />} />
                                      <Route path="/cover-letter" element={<CoverLetterStudio />} />
                                      <Route path="/interview-prep" element={<InterviewPrepSuite />} />
                                      <Route path="/analytics" element={<ResumeAnalytics />} />
                                      <Route path="/ai-enhancement" element={<AIEnhancement />} />
                                      <Route path="/resume-builder" element={<UnifiedResumeBuilder />} />
                                      <Route path="/resume-templates" element={<ResumeTemplates />} />
                                      <Route path="/ats-checker" element={<ATSChecker />} />
                <Route path="/resume-scanner" element={<Navigate to="/resume/ats-check" replace />} />
                                    </>
                                  )}

                                  {currentUniverse === 'CA_PRACTICE' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div>Loading CA PracticeOS...</div>}><CAPracticeProduct /></Suspense>} />
                                      <Route path="/ca" element={<RedundantSuffixRedirect target="/" />} />
                                    </>
                                  )}

                                  {currentUniverse === 'LEGAL_PRACTICE' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div>Loading Legal PracticeOS...</div>}><LegalPracticeProduct /></Suspense>} />
                                      <Route path="/legal" element={<RedundantSuffixRedirect target="/" />} />
                                    </>
                                  )}

                                  {currentUniverse === 'SERVICES' && (
                                    <>
                                      <Route path="/" element={<Suspense fallback={<div>Loading Professional ServicesOS...</div>}><ProfessionalServicesProduct /></Suspense>} />
                                      <Route path="/services" element={<RedundantSuffixRedirect target="/" />} />
                                    </>
                                  )}

                {/* Universal Product Hub Routes (Accessible on CORE domain, localhost, and cross-subdomain) */}
                {/* 12 Products Independent Practice Hubs & Central Testing Matrix */}
                <Route path="/products" element={<Suspense fallback={<div>Loading 12 Products Matrix...</div>}><LocalTestingDashboard /></Suspense>} />
                <Route path="/local-testing-index" element={<Suspense fallback={<div>Loading Local Testing Index...</div>}><LocalTestingDashboard /></Suspense>} />
                <Route path="/12-products" element={<Suspense fallback={<div>Loading 12 Products Matrix...</div>}><LocalTestingDashboard /></Suspense>} />
                <Route path="/ca" element={<Suspense fallback={<div>Loading CA PracticeOS...</div>}><CAPracticeProduct /></Suspense>} />
                <Route path="/ca-practice" element={<Suspense fallback={<div>Loading CA PracticeOS...</div>}><CAPracticeProduct /></Suspense>} />
                <Route path="/legal" element={<Suspense fallback={<div>Loading Legal PracticeOS...</div>}><LegalPracticeProduct /></Suspense>} />
                <Route path="/legal-practice" element={<Suspense fallback={<div>Loading Legal PracticeOS...</div>}><LegalPracticeProduct /></Suspense>} />
                <Route path="/services" element={<Suspense fallback={<div>Loading Professional ServicesOS...</div>}><ProfessionalServicesProduct /></Suspense>} />
                <Route path="/salary" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Salary Analyzer...</div>}><SalaryAnalyzer /></Suspense>} />
                <Route path="/salary/scenarios" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading What-If Simulator...</div>}><SalaryAnalyzer defaultTab="scenarios" /></Suspense>} />
                <Route path="/salary/negotiation" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Negotiation Coach...</div>}><SalaryAnalyzer defaultTab="negotiation" /></Suspense>} />
                <Route path="/salary/goals" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Salary Goals...</div>}><SalaryAnalyzer defaultTab="goals" /></Suspense>} />
                <Route path="/salary/skills-gap" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Skills Gap...</div>}><SalaryAnalyzer defaultTab="skills-gap" /></Suspense>} />
                <Route path="/salary/jobs" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Matching Jobs...</div>}><SalaryAnalyzer defaultTab="jobs" /></Suspense>} />
                <Route path="/salary/ctc-to-in-hand-calculator" element={<RouteErrorBoundary name="CTC Calculator"><Suspense fallback={<div>Loading CTC Calculator...</div>}><CtcInHandCalculatorPage /></Suspense></RouteErrorBoundary>} />
                <Route path="/salary/:role" element={<RouteErrorBoundary name="Salary Guide"><SalarySlugOrGuideRoute /></RouteErrorBoundary>} />
                <Route path="/salary/:role/:location" element={<RouteErrorBoundary name="Salary Guide"><Suspense fallback={<div>Loading Salary Guide...</div>}><SalaryGuidePage /></Suspense></RouteErrorBoundary>} />
                <Route path="/analyzer" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Salary Analyzer...</div>}><SalaryAnalyzer /></Suspense>} />
                <Route path="/salaries" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Salary Analyzer...</div>}><SalaryAnalyzer /></Suspense>} />

                <Route path="/learning" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold">Loading Learning Hub...</div>}><LearningHub /></Suspense>} />
                <Route path="/learning/comprehensive-courses" element={<Suspense fallback={null}><AllCourses /></Suspense>} />
                <Route path="/learning/courses" element={<Suspense fallback={null}><AllCourses /></Suspense>} />
                <Route path="/learning/courses/:id" element={<Suspense fallback={null}><AggregatedCourseDetail /></Suspense>} />
                <Route path="/learning/course/:slug" element={<Suspense fallback={null}><AggregatedCourseDetail /></Suspense>} />
                <Route path="/learning/paths" element={<Suspense fallback={null}><LearningPathsPage /></Suspense>} />
                <Route path="/learning/paths/:id" element={<Suspense fallback={null}><AggregatedCourseDetail /></Suspense>} />
                <Route path="/learning/certificates" element={<Suspense fallback={null}><Certificates /></Suspense>} />
                <Route path="/courses" element={<Suspense fallback={null}><AllCourses /></Suspense>} />
                <Route path="/courses/:id" element={<Suspense fallback={null}><AggregatedCourseDetail /></Suspense>} />
                <Route path="/courses/category/:category" element={<Suspense fallback={null}><AllCourses /></Suspense>} />

                <Route path="/career-map" element={<AICareerHub />} />
                <Route path="/career-map/ai-roadmap-builder" element={<InteractiveCareerRoadmapBuilder />} />
                <Route path="/career-map/my-roadmaps" element={<CareerDashboard />} />
                <Route path="/career-map/skills-gap" element={<SkillsGap />} />
                <Route path="/career-map/:id" element={<InteractiveCareerRoadmapBuilder />} />
                <Route path="/careers" element={<AICareerHub />} />
                <Route path="/careers/:role" element={<CareerRoadmapGenerator />} />

                <Route path="/career-insights" element={<RouteErrorBoundary name="Career Insights"><Suspense fallback={<div className="p-8 text-center text-xs font-semibold">Loading Career Insights...</div>}><CareerInsightsPage /></Suspense></RouteErrorBoundary>} />
                <Route path="/career-insights/salary/:slug" element={<RouteErrorBoundary name="Salary Guide"><Suspense fallback={<div className="p-8 text-center text-xs font-semibold">Loading Salary Guide...</div>}><SalaryGuidePage /></Suspense></RouteErrorBoundary>} />
                <Route path="/career-insights/salary/:role/:location" element={<RouteErrorBoundary name="Salary Guide"><Suspense fallback={<div className="p-8 text-center text-xs font-semibold">Loading Salary Guide...</div>}><SalaryGuidePage /></Suspense></RouteErrorBoundary>} />
                <Route path="/career-insights/salary" element={<RouteErrorBoundary name="Salary Analyzer"><Suspense fallback={<div className="p-8 text-center text-xs font-semibold">Loading Salary Analyzer...</div>}><SalaryAnalyzer /></Suspense></RouteErrorBoundary>} />
                <Route path="/insights" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold">Loading Career Insights...</div>}><CareerInsightsPage /></Suspense>} />
                <Route path="/public/market-insights" element={<Suspense fallback={<div>Loading Market Insights...</div>}><PublicMarketInsights /></Suspense>} />
                <Route path="/tools/market-insights" element={<Suspense fallback={<div>Loading Market Insights...</div>}><PublicMarketInsights /></Suspense>} />
                <Route path="/career-analytics" element={<Suspense fallback={<div>Loading Career Analytics...</div>}><CareerAnalyticsPage /></Suspense>} />

                <Route path="/resume" element={<UnifiedResumeHub />} />
                <Route path="/resume/build" element={<UnifiedResumeBuilder />} />
                <Route path="/resume/build/:id" element={<UnifiedResumeBuilder />} />
                <Route path="/resume/ats-check" element={<ATSChecker />} />
                <Route path="/resume/ats-check/:role" element={<ATSChecker />} />
                <Route path="/resume/templates" element={<ResumeTemplates />} />
                <Route path="/resume/cover-letter" element={<CoverLetterStudio />} />
                <Route path="/resume/interview-prep" element={<InterviewPrepSuite />} />
                <Route path="/resume/interview-prep/:slug" element={<Suspense fallback={null}><InterviewQuestionsPage /></Suspense>} />
                <Route path="/resume-builder" element={<UnifiedResumeBuilder />} />
                <Route path="/resume-templates" element={<ResumeTemplates />} />
                <Route path="/ats-checker" element={<ATSChecker />} />

                <Route path="/passport" element={<Suspense fallback={null}><CareerPassportDashboard /></Suspense>} />
                <Route path="/passport/public/:identifier" element={<Suspense fallback={null}><PublicPassport /></Suspense>} />
                <Route path="/passport/proof/:credentialId" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">Loading proof...</div>}><ProofRedirect /></Suspense>} />

                <Route path="/colleges" element={<Suspense fallback={null}><Colleges /></Suspense>} />
                <Route path="/colleges/:id" element={<Suspense fallback={null}><CollegeDetail /></Suspense>} />
                <Route path="/colleges/:id/:subTab" element={<Suspense fallback={null}><CollegeDetail /></Suspense>} />
                <Route path="/compare/:comparisonSlug" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold text-slate-300">Loading College Comparison...</div>}><CollegeComparePage /></Suspense>} />

                {/* Authority Mega-Directories */}
                <Route path="/directory" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold text-slate-300">Loading Directory Hub...</div>}><DirectoryIndex /></Suspense>} />
                <Route path="/directory/index" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold text-slate-300">Loading Directory Hub...</div>}><DirectoryIndex /></Suspense>} />
                <Route path="/directory/colleges-a-z" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold text-slate-300">Loading Colleges Directory...</div>}><CollegesAzDirectory /></Suspense>} />
                <Route path="/directory/salaries-by-role" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold text-slate-300">Loading Salary Directory...</div>}><SalariesRoleDirectory /></Suspense>} />
                <Route path="/directory/jobs-by-city" element={<Suspense fallback={<div className="p-8 text-center text-xs font-semibold text-slate-300">Loading City Job Directory...</div>}><JobsCityDirectory /></Suspense>} />

                {/* PRIORITY ROUTES - These must come BEFORE navItems.map to take precedence */}
                {/* Public Onboarding, Registration & Referral Entry Points */}
                <Route path="/signup" element={<Suspense fallback={<PageFallbackSkeleton />}><AuthPage mode="signup" /></Suspense>} />
                <Route path="/join" element={<Suspense fallback={<PageFallbackSkeleton />}><AuthPage mode="signup" /></Suspense>} />
                <Route path="/register" element={<Suspense fallback={<PageFallbackSkeleton />}><AuthPage mode="signup" /></Suspense>} />
                <Route path="/auth/signup" element={<Suspense fallback={<PageFallbackSkeleton />}><AuthPage mode="signup" /></Suspense>} />
                <Route path="/auth" element={<Suspense fallback={<PageFallbackSkeleton />}><AuthPage /></Suspense>} />
                <Route path="/network" element={<Suspense fallback={<PageFallbackSkeleton />}><NetworkMainPage /></Suspense>} />
                <Route path="/affiliate" element={<Suspense fallback={<PageFallbackSkeleton />}><AffiliatePage /></Suspense>} />
                <Route path="/affiliates" element={<Navigate to="/affiliate" replace />} />
                <Route path="/affiliate-marketplace" element={<Navigate to="/affiliate" replace />} />
                <Route path="/pricing" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Plans...</div>}><ProSubscription /></Suspense>} />
                <Route path="/subscription" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Plans...</div>}><ProSubscription /></Suspense>} />
                <Route path="/plans" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Plans...</div>}><ProSubscription /></Suspense>} />
                <Route path="/pro/subscription" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Plans...</div>}><ProSubscription /></Suspense>} />
                <Route path="/recruiters" element={
                  <Suspense fallback={
                    <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Recruiter OS...</div>
                  }>
                    <RecruiterLandingPage />
                  </Suspense>
                } />
                <Route path="/hire" element={
                  <Suspense fallback={
                    <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Recruiter OS...</div>
                  }>
                    <RecruiterLandingPage />
                  </Suspense>
                } />
                <Route path="/reels" element={
                  <Suspense fallback={
                    <div className="min-h-screen bg-black flex items-center justify-center text-white">Loading Reels...</div>
                  }>
                    <MobileReelsPage />
                  </Suspense>
                } />
                <Route path="/communities" element={
                  <Suspense fallback={
                    <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading Communities...</div>
                  }>
                    <CommunitiesPage />
                  </Suspense>
                } />
                <Route path="/communities/:slug" element={
                  <Suspense fallback={
                    <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading Communities...</div>
                  }>
                    <CommunitiesPage />
                  </Suspense>
                } />
                <Route path="/network/communities" element={
                  <Suspense fallback={
                    <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading Communities...</div>
                  }>
                    <CommunitiesPage />
                  </Suspense>
                } />
                <Route path="/network/communities/:slug" element={
                  <Suspense fallback={
                    <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading Communities...</div>
                  }>
                    <CommunitiesPage />
                  </Suspense>
                } />
                <Route path="/network/locations/:slug" element={
                  <Suspense fallback={<PageFallbackSkeleton />}>
                    <PublicNetworkDiscoveryHub type="location" />
                  </Suspense>
                } />
                <Route path="/network/skills/:slug" element={
                  <Suspense fallback={<PageFallbackSkeleton />}>
                    <PublicNetworkDiscoveryHub type="skill" />
                  </Suspense>
                } />
                <Route path="/network/industries/:slug" element={
                  <Suspense fallback={<PageFallbackSkeleton />}>
                    <PublicNetworkDiscoveryHub type="industry" />
                  </Suspense>
                } />
                <Route path="/network/segments/:slug" element={
                  <Suspense fallback={<PageFallbackSkeleton />}>
                    <PublicNetworkDiscoveryHub type="segment" />
                  </Suspense>
                } />
                <Route path="/messages" element={
                  <Suspense fallback={
                    <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading Messages...</div>
                  }>
                    <MessagesPage />
                  </Suspense>
                } />
                <Route path="/notifications" element={
                  <Suspense fallback={
                    <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading Notifications...</div>
                  }>
                    <NotificationsPage />
                  </Suspense>
                } />
                <Route path="/messages/:id" element={
                  <Suspense fallback={
                    <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading Messages...</div>
                  }>
                    <MessagesPage />
                  </Suspense>
                } />
                <Route path="/talent" element={
                  <Suspense fallback={
                    <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading Talent Directory...</div>
                  }>
                    <PeopleDirectoryPage />
                  </Suspense>
                } />
                <Route path="/dashboard" element={
                  <Suspense fallback={
                    <div className="min-h-screen flex items-center justify-center">
                      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  }>
                    <UnifiedDashboard />
                  </Suspense>
                } />
                <Route path="/employer/interview/schedule" element={
                  <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Interview Scheduler...</div>}>
                    <EmployerInterviewSchedule />
                  </Suspense>
                } />
                <Route path="/employer/interview/schedule/:id" element={
                  <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Interview Scheduler...</div>}>
                    <EmployerInterviewSchedule />
                  </Suspense>
                } />
                <Route path="/discovery/benchmark" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-400 p-8 flex items-center justify-center">Loading empirical benchmark...</div>}><BenchmarkResultsPage /></Suspense>} />
                <Route path="/discovery" element={<UDXSuperAdminGuard><UDXDiscoveryDashboard /></UDXSuperAdminGuard>} />
                <Route path="/admin/founder-command-center" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-400 p-8 flex items-center justify-center font-mono text-xs">Loading Solo Founder Command Center...</div>}><SoloFounderCommandCenter /></Suspense>} />
                <Route path="/admin/solo-founder" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-400 p-8 flex items-center justify-center font-mono text-xs">Loading Solo Founder Command Center...</div>}><SoloFounderCommandCenter /></Suspense>} />
                <Route path="/founder" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-400 p-8 flex items-center justify-center font-mono text-xs">Loading Solo Founder Command Center...</div>}><SoloFounderCommandCenter /></Suspense>} />
                <Route path="/admin/revenue-command-center" element={<Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm font-semibold text-slate-500">Loading Revenue Command Center...</div>}><RevenueCommandCenter /></Suspense>} />
                <Route path="/admin/revenue" element={<Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm font-semibold text-slate-500">Loading Revenue Command Center...</div>}><RevenueCommandCenter /></Suspense>} />
                <Route path="/billing" element={<Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm font-semibold text-slate-500">Loading Billing & Entitlements...</div>}><CentralBillingDashboard /></Suspense>} />
                <Route path="/plans" element={<Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm font-semibold text-slate-500">Loading Billing & Entitlements...</div>}><CentralBillingDashboard /></Suspense>} />
                <Route path="/admin/discovery" element={<UDXSuperAdminGuard><UDXDiscoveryDashboard /></UDXSuperAdminGuard>} />
                <Route path="/growth" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-400 p-8 flex items-center justify-center">Loading Growth Control Plane...</div>}><UDXSuperAdminGuard><GrowthControlPlane /></UDXSuperAdminGuard></Suspense>} />
                <Route path="/admin/growth" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-400 p-8 flex items-center justify-center">Loading Growth Control Plane...</div>}><UDXSuperAdminGuard><GrowthControlPlane /></UDXSuperAdminGuard></Suspense>} />
                <Route path="/daily-growth" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-400 p-8 flex items-center justify-center">Loading Daily Growth Dashboard...</div>}><UDXSuperAdminGuard><DailyGrowthDashboard /></UDXSuperAdminGuard></Suspense>} />
                <Route path="/admin/daily-growth" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-400 p-8 flex items-center justify-center">Loading Daily Growth Dashboard...</div>}><UDXSuperAdminGuard><DailyGrowthDashboard /></UDXSuperAdminGuard></Suspense>} />
                <Route path="/admin/reward-liability" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-400 p-8 flex items-center justify-center">Loading Reward Liability Dashboard...</div>}><UDXSuperAdminGuard><RewardLiabilityDashboard /></UDXSuperAdminGuard></Suspense>} />
                <Route path="/admin/global-jobs" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-400 p-8 flex items-center justify-center font-mono text-xs">Loading Global Jobs Automation Network...</div>}><UDXSuperAdminGuard><GlobalJobsAutomationCenter /></UDXSuperAdminGuard></Suspense>} />
                <Route path="/grow" element={<Suspense fallback={<div className="min-h-screen bg-[#070b14] text-slate-400 p-8 flex items-center justify-center font-mono text-xs">Loading Career Growth Hub...</div>}><CandidateGrowthPage /></Suspense>} />
                <Route path="/referrals" element={<ReferAndEarnRedirect />} />
                <Route path="/referral" element={<ReferAndEarnRedirect />} />
                <Route path="/refer-and-earn" element={<ReferAndEarnRedirect />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/privacypolicy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/terms-of-service" element={<Terms />} />
                <Route path="/unsubscribe" element={<Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading preferences...</div>}><UnsubscribePage /></Suspense>} />
                <Route path="/email-preferences" element={<Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading preferences...</div>}><UnsubscribePage /></Suspense>} />
                <Route path="/score/:token" element={<Suspense fallback={<div>Loading...</div>}><SharedScoreView /></Suspense>} />
                <Route path="/colleges/batch" element={<Suspense fallback={<div>Loading...</div>}><BatchScreening /></Suspense>} />
                <Route path="/b/:cohortCode" element={<Suspense fallback={<div>Loading...</div>}><BatchScreening /></Suspense>} />
                <Route path="/tools" element={<Tools />} />
                <Route path="/tools/skill-assessment-engine" element={<SkillAssessmentEngine />} />
                <Route path="/tools/skill-assessment" element={<SkillAssessmentEngine />} />
                {/* Free Un-Gated Public ATS Resume Checker */}
                <Route path="/ats-check" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading ATS Checker...</div>}><ATSChecker /></Suspense>} />
                <Route path="/ats-score" element={<Navigate to="/ats-check" replace />} />
                <Route path="/free-ats-check" element={<Navigate to="/ats-check" replace />} />
                {/* Core Candidate & Career Tools (Explicit Precedence over /tools/:tool generic fallback) */}
                <Route path="/tools/resume-checker" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Resume Scanner...</div>}><ResumeChecker /></Suspense>} />
                <Route path="/tools/resume-check" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Resume Scanner...</div>}><ResumeChecker /></Suspense>} />
                <Route path="/tools/ats-checker" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading ATS Scanner...</div>}><ResumeChecker /></Suspense>} />
                <Route path="/tools/job-matcher" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Job Matcher...</div>}><JobMatcher /></Suspense>} />
                <Route path="/tools/skill-assessor" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Skill Assessor...</div>}><SkillAssessor /></Suspense>} />
                <Route path="/tools/salary-analyzer" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Salary Analyzer...</div>}><SalaryAnalyzer /></Suspense>} />
                <Route path="/tools/interview-prep" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Interview Prep...</div>}><InterviewPrep /></Suspense>} />
                <Route path="/tools/cover-letter" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Cover Letter Generator...</div>}><CoverLetterGenerator /></Suspense>} />
                <Route path="/tools/cover-letter-generator" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Cover Letter Generator...</div>}><CoverLetterGenerator /></Suspense>} />
                <Route path="/tools/resume-builder" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Resume Builder...</div>}><ResumeBuilderV2 /></Suspense>} />
                <Route path="/tools/resume-optimizer" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Resume Optimizer...</div>}><ResumeOptimizer /></Suspense>} />
                <Route path="/tools/resume-tailor" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Resume Tailor...</div>}><ResumeTailorTool /></Suspense>} />
                <Route path="/tools/resume-tailor-tool" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Resume Tailor...</div>}><ResumeTailorTool /></Suspense>} />
                <Route path="/tools/role-fit-evaluator" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Role Fit Evaluator...</div>}><RoleFitEvaluator /></Suspense>} />
                <Route path="/tools/mock-interview-simulator" element={<Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading Mock Interview Simulator...</div>}><MockInterviewSimulator /></Suspense>} />
                <Route path="/resources/:slug" element={<ResourceDetail />} />
                <Route path="/resources" element={<BlogRedirect />} />
                <Route path="/blog/:slug" element={<Suspense fallback={null}><BlogPost /></Suspense>} />
                <Route path="/blog" element={<Suspense fallback={null}><Blog /></Suspense>} />
                <Route path="/skills/c-plus-plus" element={<Navigate to="/career-insights" replace />} />
                <Route path="/skills/:skill/:subtopic" element={<Suspense fallback={null}><JobsBySkill /></Suspense>} />
                <Route path="/skills/:p1/:p2/:subtopic" element={<Suspense fallback={null}><JobsBySkill /></Suspense>} />
                <Route path="/skills/:skill" element={<JobsBySkill />} />
                <Route path="/skills" element={<JobsBySkill />} />
                <Route path="/roles/:role/:subtopic" element={<Suspense fallback={null}><JobsByRole /></Suspense>} />
                <Route path="/roles/:role" element={<JobsByRole />} />
                <Route path="/roles" element={<JobsByRole />} />
                {/* Explicit Truth Layer for Location Hubs (render verified jobs) */}
                <Route path="/locations/varanasi" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/noida" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/lucknow" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/bangalore" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/mumbai" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/delhi" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/hyderabad" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/chennai" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/pune" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/indore" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/bhopal" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/patna" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/chandigarh" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/jaipur" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/coimbatore" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/visakhapatnam" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/nagpur" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/surat" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/kochi" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/bhubaneswar" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/dehradun" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/jammu" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/srinagar" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/guwahati" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/kanpur" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/agra" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/nashik" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/vadodara" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/mysuru" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/locations/:location" element={<JobsByLocation />} />
                <Route path="/locations" element={<JobsByLocation />} />
                <Route path="/industries/:industry" element={<IndustryJobs />} />
                <Route path="/industries" element={<IndustryJobs />} />
                
                {/* Priority Employer Job Posting & Management Routes (must precede /jobs/:slugOrId) */}
                <Route path="/jobs/post" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Job Composer...</div>}><JobPost /></Suspense>} />
                <Route path="/jobs/post/ai" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading AI Job Composer...</div>}><JobPostAI /></Suspense>} />
                <Route path="/jobs/post/preview" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Job Preview...</div>}><JobPostPreview /></Suspense>} />
                <Route path="/jobs/post/success" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading...</div>}><JobPostSuccess /></Suspense>} />
                <Route path="/jobs/manage" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Job Manager...</div>}><JobsManage /></Suspense>} />
                <Route path="/jobs/saved" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Saved Jobs...</div>}><SavedJobs /></Suspense>} />
                <Route path="/jobs/applied" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Applications...</div>}><MyApplications /></Suspense>} />
                <Route path="/jobs/applications" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Applications...</div>}><MyApplications /></Suspense>} />
                <Route path="/jobs/applied-jobs" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Applied Jobs...</div>}><AppliedJobs /></Suspense>} />
                <Route path="/jobs/alerts" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Job Alerts...</div>}><JobAlerts /></Suspense>} />
                <Route path="/jobs/analytics" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Job Analytics...</div>}><JobAnalytics /></Suspense>} />
                <Route path="/jobs/categories" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Job Categories...</div>}><JobCategories /></Suspense>} />
                <Route path="/jobs/companies" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Companies...</div>}><JobCompaniesPage /></Suspense>} />
                <Route path="/jobs/recommendations" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Recommendations...</div>}><JobRecommendations /></Suspense>} />
                <Route path="/jobs/matches" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Job Matches...</div>}><JobRecommendations /></Suspense>} />
                <Route path="/jobs/smart-apply" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Smart Apply...</div>}><SmartApply /></Suspense>} />
                <Route path="/jobs/ai-hub" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading AI Career Hub...</div>}><CareerDashboard /></Suspense>} />

                {/* Category Pages (Specific routes must precede wildcard) */}
                <Route path="/jobs/it-jobs" element={<Suspense fallback={<div>Loading...</div>}><JobCategoryPage /></Suspense>} />
                <Route path="/jobs/engineering-jobs" element={<Suspense fallback={<div>Loading...</div>}><JobCategoryPage /></Suspense>} />
                <Route path="/jobs/marketing-jobs" element={<Suspense fallback={<div>Loading...</div>}><JobCategoryPage /></Suspense>} />

                {/* Location Pages (Specific routes must precede wildcard) */}
                <Route path="/jobs/bangalore" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/mumbai" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/delhi" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/hyderabad" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/chennai" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/pune" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/varanasi" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/noida" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/lucknow" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/indore" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/bhopal" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/patna" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/chandigarh" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/jaipur" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/coimbatore" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/visakhapatnam" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/nagpur" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/surat" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/kochi" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/bhubaneswar" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/dehradun" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/jammu" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/srinagar" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/guwahati" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/kanpur" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/agra" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/nashik" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/vadodara" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />
                <Route path="/jobs/mysuru" element={<Suspense fallback={<div>Loading...</div>}><JobLocationPage /></Suspense>} />

                {/* Direct Job Application Route */}
                <Route path="/jobs/:id/apply" element={
                  <RouteErrorBoundary name="Job Application">
                    <Suspense fallback={<div>Loading Application...</div>}>
                      <JobApply />
                    </Suspense>
                  </RouteErrorBoundary>
                } />

                {/* Programmatic Industry & Career-Level Job Hubs */}
                <Route path="/jobs/industry/:industrySlug" element={
                  <RouteErrorBoundary name="Industry Jobs Hub">
                    <Suspense fallback={<div>Loading...</div>}>
                      <ProgrammaticJobsHub />
                    </Suspense>
                  </RouteErrorBoundary>
                } />
                <Route path="/jobs/level/:levelSlug" element={
                  <RouteErrorBoundary name="Career Level Jobs Hub">
                    <Suspense fallback={<div>Loading...</div>}>
                      <ProgrammaticJobsHub />
                    </Suspense>
                  </RouteErrorBoundary>
                } />

                {/* Specific Job Detail Routes & Role-in-City Programmatic Hubs */}
                <Route path="/jobs/:slugOrId" element={
                  <RouteErrorBoundary name="Job Details">
                    <JobSlugOrRoleCityRoute />
                  </RouteErrorBoundary>
                } />
                
                {/* Job Detail Route fallback for complex slugs */}
                <Route path="/job/:slugOrId" element={
                  <RouteErrorBoundary name="Job Details">
                    <Suspense fallback={<div>Loading...</div>}>
                      <JobDetails />
                    </Suspense>
                  </RouteErrorBoundary>
                } />
                
                {/* TalentXcel SEO Blueprint Routes */}
                <Route path="/jobs" element={
                  <RouteErrorBoundary name="Jobs Directory">
                    <Suspense fallback={<div>Loading...</div>}>
                      <JobsPage />
                    </Suspense>
                  </RouteErrorBoundary>
                } />
                
                {/* Government Jobs Intelligence Network Routes */}
                <Route path="/government-jobs" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobs /></Suspense>} />
                <Route path="/government-jobs/:country" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobs /></Suspense>} />
                <Route path="/government-jobs/:country/freshers" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobs /></Suspense>} />
                <Route path="/government-jobs/freshers" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobs /></Suspense>} />
                <Route path="/government-jobs/detail/:id" element={<Suspense fallback={<div>Loading...</div>}><GovernmentJobDetail /></Suspense>} />
                <Route path="/admin/government-sources" element={<Suspense fallback={<div>Loading...</div>}><GovernmentSourcesAdmin /></Suspense>} />
                <Route path="/admin/global-jobs" element={<Suspense fallback={<div>Loading...</div>}><GlobalJobsDashboard /></Suspense>} />
                <Route path="/admin/global-jobs/*" element={<Suspense fallback={<div>Loading...</div>}><GlobalJobsDashboard /></Suspense>} />
                
                {/* Global Employer Acquisition & Multi-Location Ingestion */}
                <Route path="/hire" element={<Suspense fallback={null}><GlobalEmployerAcquisition /></Suspense>} />
                <Route path="/employers/post-job" element={<Suspense fallback={null}><GlobalEmployerAcquisition /></Suspense>} />
                <Route path="/jobs/post/multi-location" element={<Suspense fallback={null}><MultiLocationJobComposer /></Suspense>} />
                <Route path="/about/talentxcel" element={<Suspense fallback={null}><AboutTalentXcelAI /></Suspense>} />
                
                {/* ── GSC Recovery Redirects: Resolving Historical Malformed / Dual-City URLs ── */}
                <Route path="/jobs/software-engineer/freshers/bangalore/nagpur" element={<Navigate to="/jobs/software-engineer/freshers/bangalore" replace />} />
                <Route path="/jobs/biomedical-engineer/chennai/bangalore" element={<Navigate to="/jobs/biomedical-engineer/bangalore" replace />} />
                <Route path="/jobs/experience/entry-level/bangalore/pune" element={<Navigate to="/jobs/software-engineer/freshers/bangalore" replace />} />

                {/* Global & India Jobs Matrix Engine (Role x Experience x City) */}
                <Route path="/jobs/:role/:experience/:country/:city" element={<Suspense fallback={<div>Loading...</div>}><JobsByRoleExperienceCity /></Suspense>} />
                <Route path="/jobs/:role/:experience/:city" element={<Suspense fallback={<div>Loading...</div>}><JobsByRoleExperienceCity /></Suspense>} />

                {/* Jobs Sitemap Routes - Role, City, Subtopic Combinations */}
                <Route path="/jobs/:role/:city/:subtopic" element={<Suspense fallback={<div>Loading...</div>}><JobsByRoleCity /></Suspense>} />
                <Route path="/jobs/:role/:city" element={<IndustryLevelOrRoleCityRoute />} />
                <Route path="/jobs/:role/:industry/:city" element={<Suspense fallback={<div>Loading...</div>}><JobsByRoleIndustryCity /></Suspense>} />
                <Route path="/jobs/:role/:skill/:city/:experienceLevel" element={<Suspense fallback={<div>Loading...</div>}><JobsByRoleSkillCityLevel /></Suspense>} />
                <Route path="/jobs/:role/:salaryRange/:city" element={<Suspense fallback={<div>Loading...</div>}><JobsByRoleSalaryCity /></Suspense>} />
                <Route path="/jobs/remote/:role/:city" element={<Suspense fallback={<div>Loading...</div>}><JobsByRemoteRoleCity /></Suspense>} />
                <Route path="/jobs/top-companies/:company/:role/:city" element={<Suspense fallback={<div>Loading...</div>}><JobsByCompanyRoleCity /></Suspense>} />
                
                {/* ── Global Education & College Routes (Explicit Precedence) ── */}
                <Route path="/colleges" element={<Suspense fallback={null}><Colleges /></Suspense>} />
                <Route path="/colleges/compare/:comparison" element={<Suspense fallback={null}><Colleges /></Suspense>} />
                <Route path="/colleges/state/:stateSlug" element={<Suspense fallback={null}><Colleges /></Suspense>} />
                <Route path="/colleges/exam/:examSlug" element={<Suspense fallback={null}><Colleges /></Suspense>} />
                <Route path="/colleges/:state/:degree/:type" element={<Suspense fallback={null}><Colleges /></Suspense>} />
                <Route path="/colleges/global-programs" element={<Suspense fallback={null}><GlobalPrograms /></Suspense>} />
                <Route path="/colleges/global-programs/:slug/:subpage" element={<Suspense fallback={null}><GlobalPrograms /></Suspense>} />
                <Route path="/colleges/global-programs/:slug" element={<Suspense fallback={null}><GlobalPrograms /></Suspense>} />
                <Route path="/colleges/scholarships" element={<Suspense fallback={null}><Scholarships /></Suspense>} />
                <Route path="/colleges/pathway" element={<Suspense fallback={null}><CareerPathway /></Suspense>} />
                <Route path="/colleges/:id" element={<Suspense fallback={null}><CollegeDetail /></Suspense>} />
                <Route path="/colleges/:id/:subTab" element={<Suspense fallback={null}><CollegeDetail /></Suspense>} />
                <Route path="/colleges/:id/:subTab/:extra" element={<Suspense fallback={null}><CollegeDetail /></Suspense>} />
                
                {/* ── Canonical Public SEO & Entity Routes (Explicit Precedence) ── */}
                <Route path="/rankings" element={<Suspense fallback={null}><RankingsHub /></Suspense>} />
                <Route path="/rankings/:categorySlug" element={<Suspense fallback={null}><LeaderboardPage /></Suspense>} />
                <Route path="/rankings/:categorySlug/:scopeSlug" element={<Suspense fallback={null}><LeaderboardPage /></Suspense>} />
                <Route path="/company/:slug/careers-2026" element={<Suspense fallback={null}><CompanyRecruitmentHub /></Suspense>} />
                <Route path="/company/:slug/careers" element={<Suspense fallback={null}><CompanyRecruitmentHub /></Suspense>} />
                <Route path="/company/:slug" element={<Suspense fallback={null}><CompanyPublicProfile /></Suspense>} />
                <Route path="/company/salesforce/jobs/data-engineer" element={<Navigate to="/career-insights" replace />} />
                <Route path="/ai-career-operating-system" element={<Navigate to="/career-insights" replace />} />
                <Route path="/career-operating-system" element={<Navigate to="/career-insights" replace />} />
                <Route path="/company/:company/jobs/:role/:city" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/jobs/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/jobs" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/salary/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/salary" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/company/:company/interview" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/jobs/company/:company/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/jobs/top-companies/:company/:role" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/jobs/top-companies/:company" element={<Suspense fallback={null}><CompanyRoleJobsPage /></Suspense>} />
                <Route path="/post/:slugOrId" element={<Suspense fallback={null}><PublicPostPage /></Suspense>} />
                <Route path="/posts/:slugOrId" element={<Suspense fallback={null}><PublicPostPage /></Suspense>} />
                <Route path="/feed" element={<FeedRedirectHandler />} />
                <Route path="/feed/:postId" element={<FeedParamRedirect />} />
                <Route path="/network/posts/:slugOrId" element={<Suspense fallback={null}><PublicPostPage /></Suspense>} />
                <Route path="/network/post/:slugOrId" element={<Suspense fallback={null}><PublicPostPage /></Suspense>} />
                <Route path="/topics/:slug" element={<Suspense fallback={null}><TopicHubPage /></Suspense>} />
                <Route path="/topic/:slug" element={<Suspense fallback={null}><TopicHubPage /></Suspense>} />
                <Route path="/services/:slug" element={<Suspense fallback={null}><ServiceLandingPage /></Suspense>} />
                <Route path="/claim1/watch" element={<Suspense fallback={null}><WatchPage /></Suspense>} />
                
                {/* ── Public Open-Data Benchmarks & High-Density Directory Hub ── */}
                <Route path="/directory" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Directory...</div>}><DirectoryHubPage /></Suspense>} />
                <Route path="/directory/index" element={<Navigate to="/directory" replace />} />
                <Route path="/benchmarks/india-tech-salary-report-2026" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Salary Benchmark Report...</div>}><IndiaTechSalaryReport2026 /></Suspense>} />
                <Route path="/benchmarks/tier-2-city-jobs-index-2026" element={<Suspense fallback={<div className="p-8 text-center text-sm text-muted-foreground">Loading Tier-2 Jobs Index...</div>}><Tier2CityJobsIndex2026 /></Suspense>} />
                <Route path="/benchmarks" element={<Navigate to="/benchmarks/india-tech-salary-report-2026" replace />} />
                                
                                {navItems.map((item: NavItem) => (
                                    <Route 
                                      key={item.to} 
                                      path={item.to} 
                                      element={item.page}
                                    />
                                ))}

                                 {/* First-class Public Profile route (e.g. /profile/first-middle-last or /profile/first-last) */}
                                 {/* Vanity Career Passport & Viral Peer Endorsements (High-Converting PLG Engine) */}
                                 <Route path="/u/:username" element={<UniversalProfileRouteHandler />} />
  <Route path="/u/@:username" element={<UniversalProfileRouteHandler />} />
                                                                  <Route path="/resume/:role" element={<Suspense fallback={null}><UnifiedResumeBuilder /></Suspense>} />

                                  {/* Phase 2 Ecosystem Loops: Public Reels, Recruiter OS Embeds & Explore Hub */}
                                  <Route path="/embeds" element={<Suspense fallback={<div className="min-h-screen bg-[#070b14] flex items-center justify-center text-white text-xs">Loading Embed Directory...</div>}><EmbedDirectoryPage /></Suspense>} />
                                  <Route path="/embed/:category/:slug" element={<Suspense fallback={null}><EmbedStandaloneView /></Suspense>} />
                                  <Route path="/embed/:assetId" element={<Suspense fallback={null}><EmbedStandaloneView /></Suspense>} />
                                  <Route path="/embed/jobs/:employerSlug" element={<Suspense fallback={null}><EmbedStandaloneView /></Suspense>} />
                                                                                                      
                                 <Route path="/profile/:username" element={<UniversalProfileRouteHandler />} />

                                {/* Legacy UUID-based profile redirects */}
                                <Route path="/network/people/:id" element={<ProfileUrlRedirect />} />
                                <Route path="/user/:id" element={<ProfileUrlRedirect />} />
                                <Route path="/platform" element={<Platform />} />
                                <Route path="/career-platform" element={
                                  <Suspense fallback={
                                    <div className="flex items-center justify-center min-h-[50vh]">
                                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                    </div>
                                  }>
                                    <CareerPlatformShowcasePage />
                                  </Suspense>
                                } />

                                {/* AI Services Route */}
                                <Route path="/ai/services" element={
                                  <ProtectedRoute>
                                    <AIServicesPage />
                                  </ProtectedRoute>
                                } />

                {/* All other routes */}
                <Route path="/career-dashboard" element={
                  <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-slate-500">Loading Career Pathfinder Hub...</div>}>
                    <CareerDashboard />
                  </Suspense>
                } />
                <Route path="/ai/advanced-hub" element={<AIAgentDashboard />} />
                <Route path="/ai-career-hub" element={<AICareerHub />} />
                <Route path="/career-intelligence" element={<AICareerIntelligence />} />
                                <Route path="/skills-assessment" element={<SkillsGap />} />
                                <Route path="/roadmap" element={<CareerRoadmapGenerator />} />
                                <Route path="/career-goals" element={<CareerGoals />} />
                                <Route path="/debug" element={<DebugPage />} />
                                <Route path="/diagnostics" element={<SystemDiagnostics />} />
                                <Route path="/passport" element={<PassportLayout />} />
                                <Route path="/passport/section/:section" element={<PassportLayout />} />
                                <Route path="/passport/proof/:credentialId" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">Loading proof...</div>}><ProofRedirect /></Suspense>} />
                                <Route path="/passport/public/:identifier" element={<PublicPassport />} />
                                <Route path="/passport/legacy" element={<CareerPassportDashboard />} />
                                <Route path="/passport/user/:userId" element={<CareerPassportDashboard />} />
                                <Route path="/passport/:userId" element={<FastPassportRedirect />} />
                                <Route path="/passport/:username" element={<CareerPassportDashboard />} />
                                <Route path="/career-os" element={<TalentXcelCore />} />
                                <Route path="/navigator" element={<Suspense fallback={<div>Loading...</div>}><NavigatorPage /></Suspense>} />
                                <Route path="/ai/navigator" element={<Suspense fallback={<div>Loading...</div>}><NavigatorPage /></Suspense>} />
                                <Route path="/talent-beacon" element={<Suspense fallback={<div>Loading...</div>}><TalentBeacon /></Suspense>} />
                                <Route path="/beacon" element={<Suspense fallback={<div>Loading...</div>}><TalentBeacon /></Suspense>} />
                                <Route path="/gamification" element={<Suspense fallback={<div className="min-h-screen bg-[#071329] flex items-center justify-center text-white">Loading CareerVerse...</div>}><CareerVersePage /></Suspense>} />
                                <Route path="/play" element={<Suspense fallback={<div className="min-h-screen bg-[#071329] flex items-center justify-center text-white">Loading CareerVerse...</div>}><CareerVersePage /></Suspense>} />
                                <Route path="/careerverse" element={<Suspense fallback={<div className="min-h-screen bg-[#071329] flex items-center justify-center text-white">Loading CareerVerse...</div>}><CareerVersePage /></Suspense>} />
                                <Route path="/pricing" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Plans...</div>}><ProSubscription /></Suspense>} />
                                <Route path="/subscription" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Plans...</div>}><ProSubscription /></Suspense>} />
                                <Route path="/plans" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Plans...</div>}><ProSubscription /></Suspense>} />
                                <Route path="/pro/subscription" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Plans...</div>}><ProSubscription /></Suspense>} />
                                <Route path="/pro/policy" element={<Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Policy...</div>}><ProSubscriptionPolicy /></Suspense>} />
                                <Route path="/t/@:username" element={<UniversalProfileRouteHandler />} />
                                <Route path="/t/:username" element={<UniversalProfileRouteHandler />} />
                                <Route path="/p/@:username" element={<UniversalProfileRouteHandler />} />
                                <Route path="/p/:username" element={<UniversalProfileRouteHandler />} />
                                <Route path="/@:username" element={<UniversalProfileRouteHandler />} />
                                <Route path="/qr-networking" element={<QRNetworking />} />
                                <Route path="/career-intelligence-dashboard" element={<CareerIntelligenceDashboard />} />
                                <Route path="/instant-networking" element={<InstantNetworkingSystem />} />
                                <Route path="/skills-verification" element={<SkillsVerificationCenter />} />
                                <Route path="/achievements" element={<DynamicAchievementSystem />} />
                                <Route path="/roadmap-builder" element={<InteractiveCareerRoadmapBuilder />} />
                                <Route path="/complete-intelligence" element={<CompletedCareerIntelligenceSystem />} />
                                
                                {/* Services Platform Routes */}
                                <Route path="/marketplace" element={<ServicesMarketplacePage />} />
                                <Route path="/provider/dashboard" element={<ProviderDashboard />} />
                                
                                {/* New TalentSpark Jobs Discovery */}
                                <Route path="/jobs1" element={<Suspense fallback={<div>Loading...</div>}><Jobs1 /></Suspense>} />
                                
                                <Route path="/command-center" element={
                                  <ProtectedRoute>
                                    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading CommandCenter...</div>}>
                                      <CommandCenter />
                                    </Suspense>
                                  </ProtectedRoute>
                                } />
                                <Route path="/talent-score" element={
                                  <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading TalentScore...</div>}>
                                    <TalentScorePage />
                                  </Suspense>
                                } />
                                <Route path="/talentscore" element={<Navigate to="/talent-score" replace />} />
                                <Route path="/mobile/reels" element={<Suspense fallback={<div>Loading...</div>}><MobileReelsPage /></Suspense>} />
                                 <Route path="/mobile/passport" element={<MobilePassport />} />
                                 
                                 {/* Unified Resume Builder - Primary Routes */}
                                  <Route path="/resume" element={<UnifiedResumeHub />} />
                                  <Route path="/resume/new" element={<LegacyRouteRedirect to="/resume/" message="Redirecting to Resume Hub..." />} />
                                  <Route path="/resume/upload" element={<UnifiedUploadPage />} />
                                  <Route path="/resume/build" element={<UnifiedResumeBuilder />} />
                                  <Route path="/resume/build/:id" element={<UnifiedResumeBuilder />} />
                                  <Route path="/resume/dashboard" element={<MyResumes />} />
                                  <Route path="/resume/ats-check" element={<ATSChecker />} />
                                  <Route path="/resume/ats-check/:role" element={<ATSChecker />} />
                                  <Route path="/resume/analytics" element={<ResumeAnalytics />} />
                                  <Route path="/resume/cover-letter" element={<CoverLetterStudio />} />
                                  <Route path="/resume/interview-prep" element={<InterviewPrepSuite />} />
                                  <Route path="/resume/portfolio" element={<UnifiedResumeBuilder />} />
                                  
                                  {/* Legacy Resume Routes - Redirects to Unified Builder */}
                                  <Route 
                                    path="/resume-builder/upload-enhanced" 
                                    element={
                                      <LegacyRouteRedirect 
                                        to="/resume/upload" 
                                        message="Upgrading to our new resume builder..."
                                      />
                                    } 
                                  />
                                  <Route 
                                    path="/resume/builder" 
                                    element={
                                      <LegacyRouteRedirect 
                                        to="/resume" 
                                        message="Taking you to the new resume hub..."
                                      />
                                    } 
                                  />
                                  <Route 
                                    path="/resume/edit/:id" 
                                    element={
                                      <LegacyRouteRedirect 
                                        to="/resume/build" 
                                        includeId={true}
                                        message="Opening your resume in the enhanced editor..."
                                      />
                                    } 
                                  />
                                  
                                  {/* Keep these for now - may integrate later */}
                                  <Route path="/resume/templates" element={<ResumeTemplates />} />
                                  <Route path="/resume/ai-enhancement" element={<AIEnhancement />} />
                                <Route path="/admin/users" element={<AdminLayout><UserManagement /></AdminLayout>} />
                                <Route path="/talent-database" element={<ProtectedRoute><AdminLayout><TalentDatabase /></AdminLayout></ProtectedRoute>} />
                                <Route path="/admin/security" element={<AdminLayout><SecurityCenter /></AdminLayout>} />
                                <Route path="/admin/prd" element={<AdminLayout><ProductRequirementDocument /></AdminLayout>} />
                                <Route path="/seo-suite" element={<SEOSuite />} />
                                <Route path="/admin/seo-dashboard" element={<AdminLayout><SEODashboard /></AdminLayout>} />
                                <Route path="/admin/scraped-applications" element={<AdminLayout><AdminScrapedJobApplications /></AdminLayout>} />
                                <Route path="/admin/edge-functions-monitor" element={<AdminLayout><EdgeFunctionsMonitor /></AdminLayout>} />
                                <Route path="/admin/supabase-efficiency" element={<AdminLayout><SupabaseEfficiencyDashboard /></AdminLayout>} />
                                <Route path="/admin/news-management" element={<AdminLayout><NewsManagement /></AdminLayout>} />
                                <Route path="/admin/email-automation" element={<AdminLayout><EmailAutomation /></AdminLayout>} />
                                <Route path="/admin/populate-courses" element={<AdminLayout><PopulateCoursesAdmin /></AdminLayout>} />
                                <Route path="/admin/video-manager" element={<AdminLayout><AdminVideoManager /></AdminLayout>} />
                                                                                                                                    <Route path="/admin/social-marketing" element={<AdminLayout><SocialMarketingDashboard /></AdminLayout>} />
                                 <Route path="/admin/social-marketing/studio" element={<AdminLayout><SocialContentStudio /></AdminLayout>} />
                                 <Route path="/admin/social-marketing/calendar" element={<AdminLayout><SocialMarketingCalendar /></AdminLayout>} />
                                 <Route path="/admin/embeds" element={<AdminLayout><Suspense fallback={null}><EmbedDistributionAdmin /></Suspense></AdminLayout>} />
                                 <Route path="/admin/embed-growth" element={<AdminLayout><Suspense fallback={null}><EmbedGrowthCampaignDashboard /></Suspense></AdminLayout>} />
                                 {/* Explicit Public Learning Provider Directory Routes */}
                                 <Route path="/learning/providers" element={<AllProvidersPage />} />
                                 <Route path="/learning/providers/:slug" element={<ProviderPage />} />

                                <Route path="/admin/course-management" element={
                                  <AdminLayout>
                                    <CourseManagementPage />
                                  </AdminLayout>
                                } />
                                {/* AI Company OS — Superuser only */}
                                <Route path="/company-os" element={<CompanyOSLayout />}>
                                  <Route index element={<CEODashboard />} />
                                  <Route path="decisions" element={<DecisionQueue />} />
                                  <Route path="engineering" element={<CompanyOSEngineering />} />
                                  <Route path="sales" element={<CompanyOSSales />} />
                                  <Route path="marketing" element={<CompanyOSMarketing />} />
                                  <Route path="hr" element={<CompanyOSHR />} />
                                  <Route path="finance" element={<CompanyOSFinance />} />
                                </Route>
                                <Route path="/news" element={<NewsPage />} />
                                <Route path="/news/:slug" element={<NewsPage />} />
                                <Route path="/employer/cv-database" element={<Suspense fallback={null}><EmployerAccessGuard><CVDatabase /></EmployerAccessGuard></Suspense>} />

                                {/* Communication Routes */}
                                <Route path="/communication" element={<Navigate to="/messages" replace />} />
                                <Route path="/communication/messages" element={<Navigate to="/messages" replace />} />
                                {communicationRoutes.map((route) => (
                                  <Route key={route.path} path={route.path} element={route.element} />
                                ))}

                                {/* Enhanced SEO Demo Route */}
                                <Route path="/seo-demo/:type" element={<EnhancedSEODemoWrapper />} />
                               
                                {/* Sitemap routes */}
                                <Route path="/sitemap.xml" element={<SitemapRedirect />} />
                                <Route path="/sitemap-dynamic.xml" element={<SitemapRedirect />} />
                                
                                {/* Universal Public Profile Route — /{username} */}
                                {/* Claim #1 Routes — must be before /:username catch-all */}
                                {claim1Routes
                                  .filter((r) => !r.requiresAuth && !r.requiresAdmin)
                                  .map((route) => (
                                    <Route key={route.path} path={route.path} element={route.element} />
                                  ))}
                                {claim1Routes
                                  .filter((r) => r.requiresAuth)
                                  .map((route) => (
                                    <Route key={route.path} path={route.path} element={
                                      <ProtectedRoute>{route.element}</ProtectedRoute>
                                    } />
                                  ))}

                                 {/* ── Regional Market Acquisition Hubs (/uae, /uk, /usa, /europe, /world) ── */}
                                 <Route path="/uae" element={<Suspense fallback={<div>Loading...</div>}><RegionalMarketHub /></Suspense>} />
                                 <Route path="/uae/:subSurface" element={<Suspense fallback={<div>Loading...</div>}><RegionalMarketHub /></Suspense>} />
                                 <Route path="/uk" element={<Suspense fallback={<div>Loading...</div>}><RegionalMarketHub /></Suspense>} />
                                 <Route path="/uk/:subSurface" element={<Suspense fallback={<div>Loading...</div>}><RegionalMarketHub /></Suspense>} />
                                 <Route path="/usa" element={<Suspense fallback={<div>Loading...</div>}><RegionalMarketHub /></Suspense>} />
                                 <Route path="/usa/:subSurface" element={<Suspense fallback={<div>Loading...</div>}><RegionalMarketHub /></Suspense>} />
                                 <Route path="/europe" element={<Suspense fallback={<div>Loading...</div>}><RegionalMarketHub /></Suspense>} />
                                 <Route path="/europe/:subSurface" element={<Suspense fallback={<div>Loading...</div>}><RegionalMarketHub /></Suspense>} />
                                 <Route path="/world" element={<Suspense fallback={<div>Loading...</div>}><RegionalMarketHub /></Suspense>} />
                                 <Route path="/world/:subSurface" element={<Suspense fallback={<div>Loading...</div>}><RegionalMarketHub /></Suspense>} />

                                 {/* Viral Growth & Referral Shortlink Routing */}
                                 <Route path="/r/:code" element={<Suspense fallback={<PageFallbackSkeleton />}><ReferralShortlinkRedirect /></Suspense>} />
                                 <Route path="/verify/:username" element={<Suspense fallback={<PageFallbackSkeleton />}><PeerEndorsementPage /></Suspense>} />

                                {/* Legacy /resume-scanner redirect before username catch-all */}
                                 <Route path="/resume-scanner" element={<Navigate to="/resume/ats-check" replace />} />
                                 <Route path="/:username" element={<UniversalProfileRouteHandler />} />

                                {/* Catchall 404 route - must be last */}
                                <Route path="*" element={<NotFound />} />
                              </Routes>
                            </RouteTransition>
                            </Suspense>
                          </main>
                          
                         </div>
                      </TooltipProvider>
                     </CopilotProvider>
                   </SafeRealtimeProvider>
                   
                    {/* Global Mobile Bottom Navigation */}
                    <PageSpecificBottomNav />
                  </Suspense>
                    </NotificationProvider>
                    <VoiceMiniPlayer />
                  </VoicePlayerProvider>
                                    </OptimizedAuthProvider>
              </BrowserRouter>
           </HelmetProvider>
           {/* Mobile Status Bar - Shows offline/battery status */}
           <MobileStatusBar />
            {/* Real-time Connection Status indicator removed per UX request */}
           {/* PWA Install Prompts */}
           <ChromePWAPrompt />
           <IOSInstallPrompt />
           <Toaster richColors position="top-right" />
         </QueryClientProvider>
     </ErrorBoundary>
  );
};

// Initialize production optimizations
if (typeof window !== 'undefined') {
  initializeProductionOptimizations();
}

export default App;