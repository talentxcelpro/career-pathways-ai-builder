
import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, User, Settings, FileText, MessageSquare, Heart, Camera, BarChart3, FolderOpen, Bell } from "lucide-react";

interface ProfileLayoutProps {
  children: ReactNode;
  title: string;
  description?: string;
}

const ProfileLayout = ({ children, title, description }: ProfileLayoutProps) => {
  const location = useLocation();

  const navigationItems = [
    { path: '/profile', label: 'View Profile', icon: User },
    { path: '/profile/edit', label: 'Edit Profile', icon: Settings },
    { path: '/profile/resume', label: 'Resume', icon: FileText },
    { path: '/profile/cover-letter', label: 'Cover Letters', icon: MessageSquare },
    { path: '/profile/preferences', label: 'Job Preferences', icon: Heart },
    { path: '/profile/media', label: 'Media & Portfolio', icon: Camera },
    { path: '/profile/analytics', label: 'Profile Analytics', icon: BarChart3 },
    { path: '/profile/documents', label: 'Documents', icon: FolderOpen },
    { path: '/profile/settings', label: 'Account Settings', icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-slate-950 pb-16 sm:pb-20">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-5">
        {/* Header */}
        <div className="flex items-center justify-between mb-3.5 sm:mb-5">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link 
              to="/dashboard" 
              className="inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 h-8 px-2.5 sm:px-3 transition-colors shadow-xs shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back to Dashboard</span>
              <span className="sm:hidden">Back</span>
            </Link>
            <div className="border-l border-slate-200 dark:border-slate-800 pl-2.5 sm:pl-3 min-w-0">
              <h1 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-none truncate">{title}</h1>
              {description && <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 truncate">{description}</p>}
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-start gap-3 sm:gap-4 lg:gap-5">
          {/* Compact Sidebar Navigation (horizontal swipe strip on mobile, sticky rail on desktop) */}
          <div className="w-full lg:w-48 shrink-0 lg:sticky lg:top-20">
            <Card className="border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-xs rounded-xl overflow-hidden">
              <CardContent className="p-1.5 lg:p-2">
                <nav className="flex lg:flex-col overflow-x-auto no-scrollbar gap-1 lg:gap-0.5">
                  {navigationItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center shrink-0 lg:w-full px-3 py-2 lg:px-2.5 lg:py-1.5 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap ${
                          isActive 
                            ? 'bg-blue-600 text-white shadow-xs font-bold' 
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/80'
                        }`}
                      >
                        <Icon className={`h-3.5 w-3.5 mr-1.5 lg:mr-2 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileLayout;
