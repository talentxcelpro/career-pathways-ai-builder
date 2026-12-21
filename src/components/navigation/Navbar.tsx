import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import {
  User,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  Building2,
  Shield,
  ChevronDown,
  Sparkles,
  LayoutDashboard,
  Users,
  Briefcase,
  PlayCircle,
  Globe,
  MessageSquare,
  Zap,
  Layers,
  Award,
  BookOpen,
  Compass
} from "lucide-react";
import { useAdminAccess } from '@/hooks/useAdminAccess';
import { NotificationBell } from '@/components/notifications/NotificationBell';
import { useMobileDetection } from '@/hooks/useMobileDetection';
import { TalentXcelLogo } from '@/components/common/TalentXcelLogo';
import { UniversalSearch } from '@/components/navigation/UniversalSearch';
import { getCurrentUniverse } from '@/config/domainArchitecture';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { isMobile } = useMobileDetection();
  const { isAdmin } = useAdminAccess();
  const currentUniverse = getCurrentUniverse();
  const isJobsUniverse = currentUniverse === 'JOBS' || location.pathname === '/jobs' || location.pathname.startsWith('/jobs/');

  const universeBadges: Record<string, string> = {
    JOBS: 'JobMatch OS',
    LEARNING: 'SkillPods',
    PASSPORT: 'Career Passport',
    GOVERNMENT: 'SarkariHub',
    EMPLOYERS: 'Recruiter Workspace',
    COLLEGES: 'CampusOS',
    CAREERS: 'Career Pathfinder',
    SALARY: 'PayScale',
    RESUME: 'ResumeStudio',
  };
  const productBadge = universeBadges[currentUniverse];

  // Get profile data — only fetch fields the Navbar actually renders
  const { data: profile } = useQuery({
    queryKey: ['profile', 'nav', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data: profileData } = await supabase
        .from('profiles')
        .select('id, full_name, username, profile_picture_url, user_role, primary_role')
        .eq('id', user.id)
        .maybeSingle();
      
      return profileData;
    },
    enabled: !!user?.id,
    staleTime: 10 * 60 * 1000, // 10 minutes — profile rarely changes mid-session
  });

  const userRole = (user?.user_metadata as any)?.role || (user?.user_metadata as any)?.user_type || profile?.role;
  const [activeWorkspace, setActiveWorkspace] = useState<'employer' | 'candidate'>(() => {
    const saved = localStorage.getItem('txc_active_workspace');
    if (saved === 'employer' || saved === 'candidate') return saved;
    return userRole === 'employer' ? 'employer' : 'candidate';
  });

  const switchWorkspace = (mode: 'employer' | 'candidate') => {
    setActiveWorkspace(mode);
    localStorage.setItem('txc_active_workspace', mode);
    if (mode === 'employer') {
      navigate('/dashboard?view=role');
    } else {
      navigate('/passport');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Social-First Primary Navigation Items
  const socialNavItems = [
    { to: "/jobs",            label: "Find Jobs",            icon: Briefcase },
    { to: "/resume",          label: "AI Resume Builder",    icon: BookOpen },
    { to: "/ai-career-coach", label: "AI Career Coach",      icon: Compass },
    { to: "/network",         label: "Professional Network", icon: Users },
    { to: "/passport",        label: "Career Passport",      icon: User },
    { to: "/career-insights", label: "Career Insights",      icon: Award },
    { to: "/recruiters",      label: "Hire Talent",          icon: Building2 },
    { to: "/communities",     label: "Communities",          icon: Globe },
    { to: "/messages",        label: "Messages",             icon: MessageSquare },
  ];

  // Three-Intent Organized Explore Menu
  const intentGroups = [
    {
      label: "Find a Job",
      color: "text-blue-400",
      items: [
        { to: "/jobs",             label: "Browse Jobs",          desc: "Verified openings across industries", icon: Briefcase },
        { to: "/government-jobs",  label: "Government Jobs",      desc: "PSU, UPSC & state roles",             icon: Award },
        { to: "/resume/ats-check", label: "ATS Resume Check",     desc: "SI-powered resume score",             icon: BookOpen },
        { to: "/jobs/applied",     label: "My Applications",      desc: "Track your active applications",      icon: Layers },
      ],
    },
    {
      label: "Build My Career",
      color: "text-emerald-400",
      items: [
        { to: "/passport",   label: "Career Passport",    desc: "Universal profile & TalentScore", icon: User },
        { to: "/career-map", label: "Career Map",         desc: "Skill progression trajectories",  icon: Compass },
        { to: "/learning",   label: "Learning & Skills",  desc: "High-income credentials",         icon: Zap },
        { to: "/salary/ctc-to-in-hand-calculator", label: "CTC In-Hand Calculator", desc: "FY 2026-27 take-home tax tool", icon: Award },
        { to: "/colleges",   label: "10,250+ Colleges",   desc: "NIRF rankings & placement stats", icon: Globe },
        { to: "/companies",  label: "Companies",          desc: "Explore verified employer pages", icon: Building2 },
        { to: "/communities", label: "Communities",       desc: "Industry groups & discussions",   icon: Users },
        { to: "/reels",      label: "Career Reels",       desc: "Short career & hiring videos",    icon: PlayCircle },
      ],
    },
    {
      label: "Hire Talent",
      color: "text-purple-400",
      items: [
        { to: "/recruiters",          label: "Recruiter OS",          desc: "SI-powered hiring intelligence",  icon: Sparkles },
        { to: "/talent",              label: "Talent Discovery",       desc: "Search verified candidate pool", icon: Users },
        { to: "/hire",                label: "Post a Job",             desc: "Reach qualified candidates fast", icon: Briefcase },
        { to: "/dashboard?view=role", label: "Employer Dashboard",     desc: "Requirements, matches & pipeline", icon: Layers },
      ],
    },
  ];

  const secondaryTools = [
    { to: "/tools/salary-analyzer", label: "Salary Analyzer" },
    { to: "/resume/ats-check", label: "ATS Resume Scan" },
    { to: "/career-map", label: "Career Map" },
    { to: "/government-jobs", label: "Government Jobs" },
  ];

  const isCurrentPath = (path: string) => {
    if (path === '/network') {
      return location.pathname === '/network' || location.pathname.startsWith('/network/');
    }
    if (path === '/jobs') {
      return location.pathname === '/jobs' || location.pathname.startsWith('/jobs/');
    }
    if (path === '/talent') {
      return location.pathname === '/talent' || location.pathname === '/network/people';
    }
    if (path === '/reels') {
      return location.pathname === '/reels' || location.pathname === '/mobile/reels';
    }
    if (path === '/communities') {
      return location.pathname === '/communities' || location.pathname === '/network/communities';
    }
    if (path === '/messages') {
      return location.pathname === '/messages' || location.pathname.startsWith('/network/messages');
    }
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const getInitials = () => {
    if (profile?.full_name) {
      return profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return user?.email?.[0]?.toUpperCase() || 'U';
  };

  // JobMatch OS has its own dedicated single-tier header (JobPortalHeader)
  if (currentUniverse === 'JOBS') {
    return null;
  }

  // Hide navbar on mobile when user is authenticated (mobile bottom nav wrapper handles mobile navigation)
  if (isMobile && user) {
    return null;
  }

  // Hide navbar on full-screen immersive experiences (Reels player, canvas editors, wizards)
  const isFullScreenImmersive = 
    location.pathname.startsWith('/embed/') ||
    location.pathname.startsWith('/resume/editor/') || 
    location.pathname.startsWith('/resume/wizard') ||
    location.pathname === '/mobile/reels' ||
    location.pathname === '/reels';
  if (isFullScreenImmersive) {
    return null;
  }

  const isNetworkPage = location.pathname === '/network' || location.pathname.startsWith('/network/');

  return (
    <nav className={cn(
      "bg-[#0b0f19] text-white shadow-md border-b border-slate-800/80 sticky top-0 z-50",
      isNetworkPage && "hidden md:block"
    )}>
      <div className="max-w-[1440px] mx-auto px-2 sm:px-4">
        <div className="flex justify-between items-center h-14 gap-2">
          
          {/* Executive Brand Identity */}
          <div className="flex items-center shrink-0 mr-1 sm:mr-2 gap-1.5 sm:gap-2">
            <Link to={isJobsUniverse ? "/jobs" : "/"} className="flex items-center shrink-0 gap-2">
              <TalentXcelLogo iconSize={24} textSize="text-sm sm:text-base md:text-lg" theme="dark" />
              {productBadge && (
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-blue-600 to-indigo-600 text-white border border-blue-400/30 shadow-xs">
                  {productBadge}
                </span>
              )}
            </Link>
          </div>

          {user ? (
            <>
              {/* Social-First Navigation Bar + Always-Visible Explore Modules */}
              <div className="hidden md:flex items-center gap-0.5 min-w-0 shrink">
                <div className="flex items-center gap-0.5 min-w-0 overflow-x-auto no-scrollbar">
                {socialNavItems.slice(0, 6).map((item) => {
                  const isActive = isCurrentPath(item.to);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      className={`flex items-center gap-1 px-1.5 xl:px-2 py-1.5 rounded-xl text-[11px] xl:text-xs font-semibold transition-all whitespace-nowrap shrink-0
                        ${isActive 
                          ? 'bg-blue-600 text-white shadow-sm font-bold' 
                          : 'text-slate-300 hover:text-white hover:bg-white/10'
                        }`}
                    >
                      <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                </div>

                {/* Three-Intent Explore Dropdown (Always Visible, Never Clipped) */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-xl text-[11px] xl:text-xs font-semibold text-slate-200 hover:text-white bg-white/5 hover:bg-white/15 border border-slate-700/70 transition-all whitespace-nowrap shrink-0 ml-1">
                      <span>Explore</span>
                      <ChevronDown className="h-3 w-3 shrink-0" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-[600px] bg-slate-900 border-slate-800 text-white p-3 shadow-2xl" align="start">
                    <div className="grid grid-cols-3 gap-4">
                      {intentGroups.map((group) => (
                        <div key={group.label}>
                          <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${group.color}`}>
                            {group.label}
                          </p>
                          <div className="space-y-0.5">
                            {group.items.map((item) => {
                              const ItemIcon = item.icon;
                              return (
                                <DropdownMenuItem
                                  key={item.label}
                                  onClick={() => navigate(item.to)}
                                  className="flex items-start gap-2 p-1.5 rounded-lg hover:bg-slate-800 focus:bg-slate-800 cursor-pointer"
                                >
                                  <ItemIcon className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                                  <div>
                                    <p className="text-xs font-semibold text-slate-200 leading-tight">{item.label}</p>
                                    <p className="text-[10px] text-slate-500 leading-tight">{item.desc}</p>
                                  </div>
                                </DropdownMenuItem>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Top Right: Universal Search + Workspace Mode + Notifications + User Avatar */}
              <div className="flex items-center space-x-1.5 shrink-0">
                <div className="hidden lg:block">
                  <UniversalSearch />
                </div>
                
                {/* Dynamic Role / Workspace Switcher Pill */}
                {activeWorkspace === 'employer' ? (
                  <div className="hidden lg:flex items-center gap-1.5 bg-slate-900 border border-blue-500/40 rounded-xl p-0.5 pl-2 shadow-xs whitespace-nowrap shrink-0">
                    <Link
                      to="/dashboard?view=role"
                      className="flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 whitespace-nowrap"
                    >
                      <Building2 className="h-3.5 w-3.5 text-blue-400 animate-pulse shrink-0" />
                      <span>Recruiter OS</span>
                      <span className="text-[9px] uppercase font-black bg-blue-600 text-white px-1.5 py-0.2 rounded">PRO</span>
                    </Link>
                    <button
                      onClick={() => switchWorkspace('candidate')}
                      className="text-[11px] text-slate-400 hover:text-white px-1.5 py-0.5 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
                      title="Switch to Candidate mode"
                    >
                      Switch to Career
                    </button>
                  </div>
                ) : (
                  <div className="hidden lg:flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-xl p-0.5 pl-2 shadow-xs whitespace-nowrap shrink-0">
                    <Link
                      to="/passport"
                      className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 whitespace-nowrap"
                    >
                      <User className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>My Career</span>
                    </Link>
                    <button
                      onClick={() => switchWorkspace('employer')}
                      className="flex items-center gap-1 text-[11px] font-bold text-blue-400 hover:text-blue-200 px-1.5 py-0.5 rounded-lg bg-blue-950/60 border border-blue-800/50 hover:bg-blue-900/60 transition-colors whitespace-nowrap"
                      title="Open Recruiter OS"
                    >
                      <Building2 className="h-3 w-3 shrink-0" />
                      <span>Recruiter OS</span>
                    </button>
                  </div>
                )}

                
                {/* Direct Messages Icon Link */}
                <Link
                  to="/messages"
                  className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors relative"
                  title="Messages"
                >
                  <MessageSquare className="h-4 w-4" />
                </Link>

                {/* Notification Bell */}
                <div className="relative text-slate-300 hover:text-white">
                  <NotificationBell />
                </div>

                {/* User Dropdown Avatar */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0 border border-slate-700 hover:border-slate-500">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={profile?.profile_picture_url && !profile.profile_picture_url.includes('chatr.chat') ? profile.profile_picture_url : undefined} />
                        <AvatarFallback className="bg-slate-800 text-white font-extrabold text-xs">
                          {getInitials()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-60 bg-slate-900 border-slate-800 text-white shadow-2xl p-1" align="end">
                    <div className="flex items-center justify-start space-x-2 p-2">
                      <div className="flex flex-col space-y-1 leading-none">
                        <p className="font-bold text-sm text-white">{profile?.full_name || 'User'}</p>
                        <p className="w-[200px] truncate text-xs text-slate-400">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    
                    <DropdownMenuSeparator className="bg-slate-800" />

                    {/* Mode Switcher inside Menu */}
                    <DropdownMenuItem 
                      onClick={() => switchWorkspace(activeWorkspace === 'employer' ? 'candidate' : 'employer')}
                      className="text-xs font-bold hover:bg-slate-800 focus:bg-slate-800 text-blue-400 cursor-pointer flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-blue-400" />
                        <span>{activeWorkspace === 'employer' ? 'Switch to My Career' : 'Switch to Recruiter OS'}</span>
                      </div>
                      <Badge variant="outline" className="text-[10px] text-blue-300 border-blue-800 py-0">
                        {activeWorkspace === 'employer' ? 'Recruiter' : 'Candidate'}
                      </Badge>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-slate-800" />

                    <DropdownMenuItem 
                      onClick={() => navigate('/passport')}
                      className="text-xs font-bold hover:bg-slate-800 focus:bg-slate-800 text-slate-200 cursor-pointer"
                    >
                      <User className="mr-2 h-4 w-4 text-emerald-400" />
                      <span>Career Passport & TalentScore</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem 
                      onClick={() => navigate(activeWorkspace === 'employer' ? '/dashboard?view=role' : '/dashboard')}
                      className="text-xs font-bold hover:bg-slate-800 focus:bg-slate-800 text-slate-200 cursor-pointer"
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4 text-sky-400" />
                      <span>{activeWorkspace === 'employer' ? 'Recruiter OS Dashboard' : 'Dashboard'}</span>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem 
                      onClick={() => navigate('/profile/edit')}
                      className="text-xs font-bold hover:bg-slate-800 focus:bg-slate-800 text-slate-200 cursor-pointer"
                    >
                      <Settings className="mr-2 h-4 w-4 text-purple-400" />
                      <span>Profile & Settings</span>
                    </DropdownMenuItem>

                    {isAdmin && (
                      <>
                        <DropdownMenuItem 
                          onClick={() => navigate('/admin/founder-command-center')}
                          className="text-xs font-bold hover:bg-slate-800 focus:bg-slate-800 text-emerald-400 cursor-pointer"
                        >
                          <Zap className="mr-2 h-4 w-4 text-emerald-400" />
                          <span>Founder Command Center</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => navigate('/admin')}
                          className="text-xs font-bold hover:bg-slate-800 focus:bg-slate-800 text-amber-300 cursor-pointer"
                        >
                          <Shield className="mr-2 h-4 w-4 text-amber-400" />
                          <span>Admin Dashboard</span>
                        </DropdownMenuItem>
                      </>
                    )}

                    <DropdownMenuSeparator className="bg-slate-800" />
                    <DropdownMenuItem 
                      onClick={handleSignOut}
                      className="text-xs font-bold hover:bg-slate-800 focus:bg-slate-800 text-red-400 cursor-pointer"
                    >
                      <LogOut className="mr-2 h-4 w-4 text-red-400" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </>
          ) : (
            <div className="flex items-center space-x-2 sm:space-x-3">
              {/* Public Navigation Links */}
              <div className="hidden lg:flex items-center gap-1 mr-2">
                {isJobsUniverse ? (
                  <>
                    <Link
                      to="/jobs"
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap
                        ${location.pathname === '/jobs' || location.pathname === '/' ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white hover:bg-white/10'}`}
                    >
                      <Briefcase className="h-3.5 w-3.5 text-blue-400" />
                      <span>Find Jobs</span>
                    </Link>
                    <Link
                      to="/companies"
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap
                        ${location.pathname.startsWith('/companies') ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white hover:bg-white/10'}`}
                    >
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      <span>Companies</span>
                    </Link>
                    <Link
                      to="/salary"
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap
                        ${location.pathname.startsWith('/salary') ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white hover:bg-white/10'}`}
                    >
                      <Award className="h-3.5 w-3.5 text-slate-400" />
                      <span>Salaries</span>
                    </Link>
                    <Link
                      to="/resume/ats-check"
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap
                        ${location.pathname.startsWith('/resume') ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white hover:bg-white/10'}`}
                    >
                      <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                      <span>ATS Resume</span>
                    </Link>
                  </>
                ) : (
                  <>
                    {socialNavItems.slice(0, 6).map(item => {
                      const Icon = item.icon;
                      const isActive = isCurrentPath(item.to);
                      return (
                        <Link
                          key={item.label}
                          to={item.to}
                          className={`flex items-center gap-1 px-1.5 xl:px-2 py-1.5 rounded-xl text-[11px] xl:text-xs font-semibold transition-all whitespace-nowrap
                            ${isActive ? 'bg-blue-600 text-white font-bold' : 'text-slate-300 hover:text-white hover:bg-white/10'}`}
                        >
                          <Icon className="h-3.5 w-3.5 text-slate-400" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] xl:text-xs font-semibold text-slate-200 hover:text-white bg-white/5 hover:bg-white/15 border border-slate-700/70 transition-all whitespace-nowrap shrink-0 ml-1">
                          <span>Explore</span>
                          <ChevronDown className="h-3 w-3 shrink-0" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-[600px] bg-slate-900 border-slate-800 text-white p-3 shadow-2xl" align="start">
                        <div className="grid grid-cols-3 gap-4">
                          {intentGroups.map((group) => (
                            <div key={group.label}>
                              <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${group.color}`}>
                                {group.label}
                              </p>
                              <div className="space-y-0.5">
                                {group.items.map((item) => {
                                  const ItemIcon = item.icon;
                                  return (
                                    <DropdownMenuItem
                                      key={item.label}
                                      onClick={() => navigate(item.to)}
                                      className="flex items-start gap-2 p-1.5 rounded-lg hover:bg-slate-800 focus:bg-slate-800 cursor-pointer"
                                    >
                                      <ItemIcon className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                                      <div>
                                        <p className="text-xs font-semibold text-slate-200 leading-tight">{item.label}</p>
                                        <p className="text-[10px] text-slate-500 leading-tight">{item.desc}</p>
                                      </div>
                                    </DropdownMenuItem>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                )}
              </div>

              
              <div className="hidden xl:block">
                <UniversalSearch />
              </div>

              <Button 
                onClick={() => navigate('/auth/login')}
                variant="ghost" 
                size="sm"
                className="!bg-transparent hover:!bg-white/10 text-slate-200 hover:text-white text-xs font-bold px-2 sm:px-3 h-8 shrink-0"
              >
                Log In
              </Button>

              <Button 
                onClick={() => navigate('/auth/register')}
                size="sm"
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl px-2.5 sm:px-3 h-8 shadow shrink-0 whitespace-nowrap"
              >
                <span className="hidden sm:inline">Join Network</span>
                <span className="sm:hidden">Join</span>
              </Button>

              {/* Clear Recruiter Entry Door (Last) */}
              <Link
                to="/recruiters"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-md shadow-blue-500/30 transition-all border border-blue-400/30 whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-200" />
                <span>{isJobsUniverse ? 'Post a Job' : 'Hire Talent'}</span>
              </Link>
            </div>
          )}

          {/* Mobile Menu Button - Visible to unauthenticated or mobile guests */}
          <div className="md:hidden flex items-center ml-1 sm:ml-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1 text-slate-300 hover:text-white shrink-0 h-8 w-8 flex items-center justify-center"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5 sm:h-6 sm:w-6" /> : <Menu className="h-5 w-5 sm:h-6 sm:w-6" />}
            </Button>
          </div>

        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0b0f19] px-4 pt-2 pb-4 space-y-1">
          <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Professional Network
          </p>
          {socialNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800"
              >
                <Icon className="h-4 w-4 text-blue-400" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <p className="px-2 pt-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-t border-slate-800/80">
            Explore Tools
          </p>
          {secondaryTools.slice(0, 4).map((tool) => (
            <Link
              key={tool.label}
              to={tool.to}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800"
            >
              {tool.label}
            </Link>
          ))}

          <div className="pt-2 border-t border-slate-800/80 flex flex-col gap-2">
            <Link
              to="/recruiters"
              onClick={() => setIsMobileMenuOpen(false)}
              className="w-full text-center py-2 px-3 rounded-xl text-xs font-black text-white bg-gradient-to-r from-blue-600 to-indigo-600"
            >
              Hire Talent (Recruiter OS) →
            </Link>
            {!user && (
              <div className="flex items-center gap-2">
                <Button 
                  onClick={() => { setIsMobileMenuOpen(false); navigate('/auth/login'); }}
                  variant="outline" 
                  size="sm"
                  className="flex-1 text-xs font-bold border-slate-700 text-slate-200"
                >
                  Log In
                </Button>
                <Button 
                  onClick={() => { setIsMobileMenuOpen(false); navigate('/auth/register'); }}
                  size="sm"
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl"
                >
                  Join Network
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

