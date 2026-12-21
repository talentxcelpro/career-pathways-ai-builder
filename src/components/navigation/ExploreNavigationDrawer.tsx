import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Award,
  BookOpen,
  Layers,
  User,
  Compass,
  Zap,
  Globe,
  Building2,
  Sparkles,
  Users,
  Search,
  X,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
} from 'lucide-react';
import { TalentXcelLogo } from '@/components/common/TalentXcelLogo';

export interface ExploreItem {
  to: string;
  label: string;
  desc: string;
  icon: React.ElementType;
}

export interface ExploreGroup {
  label: string;
  color: string;
  textColor: string;
  badge?: string;
  items: ExploreItem[];
}

export const EXPLORE_GROUPS: ExploreGroup[] = [
  {
    label: 'Find a Job',
    color: 'text-blue-600 dark:text-blue-400',
    textColor: 'text-blue-600 dark:text-blue-400',
    badge: 'Careers',
    items: [
      { to: '/jobs', label: 'Browse Jobs', desc: 'Millions of live opportunities', icon: Briefcase },
      { to: '/government-jobs', label: 'Government Jobs', desc: 'PSU, UPSC & state roles', icon: Award },
      { to: '/resume/ats-check', label: 'ATS Resume Check', desc: 'SI-powered resume score', icon: BookOpen },
      { to: '/jobs/applied', label: 'My Applications', desc: 'Track your active applications', icon: Layers },
    ],
  },
  {
    label: 'Build My Career',
    color: 'text-emerald-600 dark:text-emerald-400',
    textColor: 'text-emerald-600 dark:text-emerald-400',
    badge: 'Intelligence',
    items: [
      { to: '/passport', label: 'Career Passport', desc: 'Universal profile & TalentScore', icon: User },
      { to: '/career-map', label: 'Career Map', desc: 'Skill progression trajectories', icon: Compass },
      { to: '/learning', label: 'Learning & Skills', desc: 'High-income credentials', icon: Zap },
      { to: '/rankings', label: 'Salary & Rankings', desc: 'Compensation benchmarks', icon: Award },
      { to: '/colleges', label: '10,250+ Colleges', desc: 'NIRF rankings & placement stats', icon: Globe },
      { to: '/companies', label: 'Companies', desc: 'Explore verified employer pages', icon: Building2 },
    ],
  },
  {
    label: 'Hire Talent',
    color: 'text-purple-600 dark:text-purple-400',
    textColor: 'text-purple-600 dark:text-purple-400',
    badge: 'Enterprise',
    items: [
      { to: '/recruiters', label: 'Recruiter OS', desc: 'SI-powered hiring intelligence', icon: Sparkles },
      { to: '/talent', label: 'Talent Discovery', desc: 'Search verified candidate pool', icon: Users },
      { to: '/hire', label: 'Post a Job', desc: 'Reach qualified candidates fast', icon: Briefcase },
      { to: '/dashboard?view=role', label: 'Employer Dashboard', desc: 'Requirements, matches & pipeline', icon: Layers },
    ],
  },
];

const ITEM_STYLES: Record<string, { gradient: string; shadow: string }> = {
  '/jobs': { gradient: 'from-sky-400 via-blue-500 to-blue-600', shadow: 'shadow-blue-500/35' },
  '/government-jobs': { gradient: 'from-amber-400 via-orange-500 to-amber-600', shadow: 'shadow-amber-500/35' },
  '/resume/ats-check': { gradient: 'from-emerald-400 via-green-500 to-teal-600', shadow: 'shadow-emerald-500/35' },
  '/jobs/applied': { gradient: 'from-indigo-400 via-indigo-500 to-violet-600', shadow: 'shadow-indigo-500/35' },
  '/passport': { gradient: 'from-violet-400 via-purple-500 to-indigo-600', shadow: 'shadow-purple-500/35' },
  '/career-map': { gradient: 'from-teal-400 via-cyan-500 to-sky-600', shadow: 'shadow-cyan-500/35' },
  '/learning': { gradient: 'from-orange-400 via-rose-500 to-pink-500', shadow: 'shadow-rose-500/35' },
  '/rankings': { gradient: 'from-amber-400 via-yellow-500 to-orange-500', shadow: 'shadow-amber-500/35' },
  '/colleges': { gradient: 'from-sky-400 via-cyan-500 to-blue-600', shadow: 'shadow-sky-500/35' },
  '/companies': { gradient: 'from-slate-500 via-slate-600 to-slate-800', shadow: 'shadow-slate-500/30' },
  '/recruiters': { gradient: 'from-fuchsia-400 via-purple-500 to-indigo-600', shadow: 'shadow-purple-500/35' },
  '/talent': { gradient: 'from-blue-400 via-indigo-500 to-blue-600', shadow: 'shadow-indigo-500/35' },
  '/hire': { gradient: 'from-rose-400 via-pink-500 to-rose-600', shadow: 'shadow-pink-500/35' },
  '/dashboard?view=role': { gradient: 'from-cyan-400 via-teal-500 to-emerald-600', shadow: 'shadow-teal-500/35' },
};

interface ExploreNavigationDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ExploreNavigationDrawer: React.FC<ExploreNavigationDrawerProps> = ({
  open,
  onOpenChange,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const primaryGroup = EXPLORE_GROUPS[0];
  const secondaryGroups = useMemo(() => EXPLORE_GROUPS.slice(1), []);

  const normQuery = query.trim().toLowerCase();
  const filteredPrimary = normQuery
    ? primaryGroup.items.filter(
        (i) => i.label.toLowerCase().includes(normQuery) || i.desc.toLowerCase().includes(normQuery)
      )
    : primaryGroup.items;

  const filteredSecondary = useMemo(() => {
    if (!normQuery) return secondaryGroups;
    return secondaryGroups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (i) => i.label.toLowerCase().includes(normQuery) || i.desc.toLowerCase().includes(normQuery)
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [normQuery, secondaryGroups]);

  const showSecondary = moreOpen || normQuery.length > 0;
  const secondaryCount = secondaryGroups.reduce((acc, g) => acc + g.items.length, 0);

  const handleSelect = (to: string) => {
    onOpenChange(false);
    navigate(to);
  };

  if (!open || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-end p-4"
      style={{
        backgroundColor: 'rgba(15, 23, 42, 0.28)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
      }}
      onClick={() => onOpenChange(false)}
    >
      <aside
        aria-label="Explore TalentXcel"
        className="relative select-none transition-all duration-300 ease-out shrink-0 animate-in slide-in-from-right-4 duration-200"
        style={{
          width: collapsed ? 56 : 196,
          minWidth: collapsed ? 56 : 196,
          maxWidth: collapsed ? 56 : 196,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`relative rounded-[22px] border border-white/85 dark:border-white/20 transition-all duration-300 ${
            collapsed ? 'px-1.5 py-2' : 'p-2'
          }`}
          style={{
            background:
              'linear-gradient(155deg, rgba(255, 255, 255, 0.82) 0%, rgba(244, 247, 252, 0.72) 55%, rgba(255, 255, 255, 0.78) 100%)',
            backdropFilter: 'blur(28px) saturate(180%)',
            WebkitBackdropFilter: 'blur(28px) saturate(180%)',
            boxShadow:
              '0 24px 60px -14px rgba(15, 23, 42, 0.34), inset 0 1px 1px rgba(255, 255, 255, 0.95), inset 0 -1px 1px rgba(255, 255, 255, 0.35)',
          }}
        >
          {/* Specular sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[22px] bg-gradient-to-b from-white/55 via-white/15 to-white/30 dark:from-white/15 dark:via-transparent dark:to-white/5"
          />

          {/* Floating Expand / Collapse pill on left edge */}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand explore menu' : 'Collapse explore menu'}
            title={collapsed ? 'Expand explore menu' : 'Collapse explore menu'}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/95 bg-white/95 text-slate-800 shadow-[0_4px_14px_rgba(15,23,42,0.22)] hover:scale-110 active:scale-95 transition-transform cursor-pointer"
            style={{ position: 'absolute', left: -14, top: 20, zIndex: 40 }}
          >
            {collapsed ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          </button>

          {/* Header with TalentXcel Logo */}
          <div
            className={`relative z-10 flex items-center mb-3 ${
              collapsed ? 'justify-center' : 'justify-between gap-2 px-1'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 shadow-lg shadow-slate-900/25 ring-1 ring-white/50">
                <TalentXcelLogo iconSize={20} showText={false} theme="dark" />
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <div className="text-[13px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
                    Explore
                  </div>
                  <div className="text-[10px] font-medium text-slate-700/80 dark:text-slate-300 leading-tight truncate">
                    Ecosystem
                  </div>
                </div>
              )}
            </div>

            {!collapsed && (
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close explore"
                className="flex items-center justify-center rounded-full bg-slate-900/10 hover:bg-slate-900/20 text-slate-800 transition-colors cursor-pointer shrink-0"
                style={{ width: 22, height: 22 }}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Search Pill */}
          <div className={`relative z-10 mb-3 ${collapsed ? 'flex justify-center' : ''}`}>
            {collapsed ? (
              <button
                type="button"
                onClick={() => {
                  setCollapsed(false);
                  window.setTimeout(() => searchInputRef.current?.focus(), 200);
                }}
                aria-label="Search ecosystem"
                title="Search ecosystem"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/55 border border-white/80 text-slate-800 hover:bg-white/80 shadow-sm transition-all cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5 rounded-xl bg-slate-900/[0.08] dark:bg-white/10 border border-white/60 px-2.5 py-1.5 shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]">
                <Search className="h-3.5 w-3.5 text-slate-700/80 shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search"
                  className="w-full bg-transparent text-[12px] font-medium text-slate-900 placeholder:text-slate-700/65 focus:outline-none"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="text-slate-700 hover:text-slate-950 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                ) : (
                  <span className="inline-flex items-center rounded bg-white/55 px-1 py-0.5 text-[9.5px] font-bold text-slate-700/80 border border-white/60">
                    ⌘K
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Primary Group: Find a Job */}
          <div className="relative z-10">
            {!collapsed && (
              <div className="px-2 mb-1 text-[10.5px] font-semibold text-slate-700/75">
                {primaryGroup.label}
              </div>
            )}
            <div className={`space-y-1 ${collapsed ? 'flex flex-col items-center' : ''}`}>
              {filteredPrimary.map((item) => {
                const Icon = item.icon;
                const style = ITEM_STYLES[item.to] || {
                  gradient: 'from-blue-400 to-blue-600',
                  shadow: 'shadow-blue-500/35',
                };
                const isActive = location.pathname === item.to;

                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => handleSelect(item.to)}
                    className={`group relative flex items-center transition-all duration-200 cursor-pointer ${
                      collapsed
                        ? `h-9 w-9 justify-center rounded-xl ${isActive ? 'scale-105' : 'hover:scale-105'}`
                        : `w-full justify-between px-2 py-1.5 rounded-xl text-left ${
                            isActive
                              ? 'bg-gradient-to-r from-white/90 via-white/80 to-white/60 border border-white/90 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.22),inset_0_1px_1px_rgba(255,255,255,1)] text-slate-900'
                              : 'border border-transparent hover:bg-white/40 text-slate-800'
                          }`
                    }`}
                  >
                    <div className={`flex items-center min-w-0 ${collapsed ? '' : 'gap-2.5'}`}>
                      <div
                        className={`relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${style.gradient} text-white shadow-md ${style.shadow} ring-1 ring-white/50`}
                        style={{ width: collapsed ? 32 : 26, height: collapsed ? 32 : 26 }}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-1 top-0.5 h-1.5 rounded-full bg-white/35 blur-[1px]"
                        />
                      </div>
                      {!collapsed && (
                        <span className="text-[12px] font-semibold tracking-tight truncate">
                          {item.label}
                        </span>
                      )}
                    </div>

                    {collapsed && (
                      <span className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 z-[120] whitespace-nowrap rounded-xl border border-white/85 bg-white/90 backdrop-blur-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 shadow-xl opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
                        {item.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Collapsible Groups: Build My Career & Hire Talent */}
          <div className="relative z-10 mt-2.5 pt-2.5 border-t border-slate-900/10">
            {collapsed ? (
              <div className="flex flex-col items-center space-y-1">
                {secondaryGroups.flatMap((g) => g.items).slice(0, 4).map((item) => {
                  const Icon = item.icon;
                  const style = ITEM_STYLES[item.to] || {
                    gradient: 'from-emerald-400 to-teal-600',
                    shadow: 'shadow-emerald-500/35',
                  };
                  return (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => handleSelect(item.to)}
                      className="group relative flex h-9 w-9 items-center justify-center rounded-xl hover:scale-105 transition-transform cursor-pointer"
                    >
                      <div
                        className={`relative flex items-center justify-center rounded-xl bg-gradient-to-br ${style.gradient} text-white shadow-md ${style.shadow} ring-1 ring-white/50`}
                        style={{ width: 32, height: 32 }}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <span className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 z-[120] whitespace-nowrap rounded-xl border border-white/85 bg-white/90 backdrop-blur-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 shadow-xl opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setMoreOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between px-2 py-1 mb-1 text-[10.5px] font-semibold text-slate-700/80 hover:text-slate-950 transition-colors cursor-pointer"
                >
                  <span>Career &amp; Hiring ({secondaryCount})</span>
                  {showSecondary ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </button>

                {showSecondary && (
                  <div className="max-h-[210px] overflow-y-auto pr-0.5 space-y-2">
                    {filteredSecondary.map((group) => (
                      <div key={group.label} className="space-y-0.5">
                        <div className="px-2 text-[9.5px] font-bold uppercase tracking-wider text-slate-600/75">
                          {group.label}
                        </div>
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const style = ITEM_STYLES[item.to] || {
                            gradient: 'from-blue-400 to-blue-600',
                            shadow: 'shadow-blue-500/35',
                          };
                          return (
                            <button
                              key={item.to}
                              type="button"
                              onClick={() => handleSelect(item.to)}
                              className="w-full flex items-center gap-2 px-2 py-1 rounded-xl text-left hover:bg-white/45 text-slate-800 transition-colors cursor-pointer"
                            >
                              <div
                                className={`flex shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${style.gradient} text-white shadow-sm ${style.shadow} ring-1 ring-white/40`}
                                style={{ width: 22, height: 22 }}
                              >
                                <Icon className="h-3 w-3" />
                              </div>
                              <span className="text-[11px] font-semibold truncate">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Bottom Inset Status Card */}
          {!collapsed && (
            <div className="relative z-10 mt-2.5 rounded-2xl border border-white/70 bg-white/35 backdrop-blur-xl p-2 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-[10px] font-black flex items-center justify-center shadow-md ring-2 ring-white/80 shrink-0">
                  TX
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-slate-900 leading-tight truncate">
                    14 Modules
                  </div>
                  <div className="text-[10px] font-medium text-slate-700/80 leading-tight truncate">
                    All-in-one Hub
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleSelect('/jobs')}
                aria-label="Browse Jobs"
                className="flex h-6 w-6 items-center justify-center rounded-full bg-white/60 hover:bg-white/90 text-slate-700 shadow-sm transition-colors cursor-pointer shrink-0"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>,
    document.body
  );
};
