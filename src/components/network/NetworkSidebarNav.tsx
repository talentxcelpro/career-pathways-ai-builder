import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MessageSquare,
  Sparkles,
  Trophy,
  Gift,
  Store,
  Flame,
  ExternalLink,
  Users,
  TrendingUp,
  Compass,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ShieldCheck,
  ArrowUpDown,
  BookOpen,
  Bookmark,
  Clock,
  Settings,
  Search,
  X,
} from 'lucide-react';
import { TalentXcelLogo } from '@/components/common/TalentXcelLogo';

interface NetworkSidebarNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  connectionCount?: number;
  articleCount?: number;
  pendingRequestsCount?: number;
  onNavigate?: () => void;
  onCloseDrawer?: () => void;
  defaultCollapsed?: boolean;
  collapsible?: boolean;
}

type ModuleItem = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  shadow: string;
  description: string;
  badge: string | null;
  badgeTone?: 'neutral' | 'alert' | 'earn' | 'accent';
  to?: string;
  href?: string;
  isLiveLink?: boolean;
  openInNewTab?: boolean;
  hasPending?: boolean;
  isLiveNotification?: boolean;
};

type NavLinkItem = {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  shadow: string;
};

export const NetworkSidebarNav: React.FC<NetworkSidebarNavProps> = ({
  activeTab,
  onTabChange,
  connectionCount = 0,
  articleCount = 35,
  pendingRequestsCount = 0,
  onNavigate,
  onCloseDrawer,
  defaultCollapsed = false,
  collapsible = true,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const primaryItems: ModuleItem[] = useMemo(
    () => [
      {
        id: 'feed',
        label: 'Feed',
        icon: MessageSquare,
        gradient: 'from-orange-400 via-orange-500 to-rose-500',
        shadow: 'shadow-orange-500/40',
        description: 'Community stream & updates',
        badge: null,
      },
      {
        id: 'connections',
        label: 'Connections',
        icon: Users,
        gradient: 'from-sky-400 via-blue-500 to-blue-600',
        shadow: 'shadow-blue-500/40',
        description: 'Real accepted connections',
        badge: `${connectionCount}`,
        badgeTone: pendingRequestsCount > 0 ? 'alert' : 'neutral',
        hasPending: pendingRequestsCount > 0,
      },
      {
        id: 'discover',
        label: 'Discover',
        icon: Compass,
        gradient: 'from-emerald-400 via-green-500 to-emerald-600',
        shadow: 'shadow-emerald-500/40',
        description: 'Career Hub & Articles',
        badge: `${articleCount}`,
        badgeTone: 'accent',
      },
      {
        id: 'smart-feed',
        label: 'Smart Feed',
        icon: Sparkles,
        gradient: 'from-violet-400 via-purple-500 to-indigo-600',
        shadow: 'shadow-purple-500/40',
        description: 'AI ranked & curated posts',
        badge: null,
      },
      {
        id: 'analytics',
        label: 'Analytics',
        icon: TrendingUp,
        gradient: 'from-teal-400 via-emerald-500 to-cyan-600',
        shadow: 'shadow-teal-500/40',
        description: 'Reach & engagement telemetry',
        badge: null,
      },
    ],
    [connectionCount, articleCount, pendingRequestsCount]
  );

  const secondaryItems: ModuleItem[] = useMemo(
    () => [
      {
        id: 'gamification',
        label: 'Gamification',
        icon: Trophy,
        gradient: 'from-amber-400 via-orange-500 to-amber-600',
        shadow: 'shadow-amber-500/35',
        description: 'Live Career RPG & Quests',
        badge: 'RPG',
        badgeTone: 'accent',
        isLiveLink: true,
      },
      {
        id: 'grow',
        label: 'Grow',
        icon: Flame,
        gradient: 'from-orange-400 via-rose-500 to-pink-500',
        shadow: 'shadow-rose-500/35',
        description: 'TalentScore & career velocity',
        badge: 'Score',
        badgeTone: 'accent',
        to: '/talent-score',
        href: 'https://talentxcel.in/talent-score',
      },
      {
        id: 'refer-and-earn',
        label: 'Refer & Earn',
        icon: Gift,
        gradient: 'from-pink-400 via-rose-500 to-pink-600',
        shadow: 'shadow-pink-500/35',
        description: 'Invite peers & earn TXC',
        badge: null,
      },
      {
        id: 'affiliate-marketplace',
        label: 'Affiliate Marketplace',
        icon: Store,
        gradient: 'from-cyan-400 via-teal-500 to-emerald-500',
        shadow: 'shadow-teal-500/35',
        description: 'Promote TalentXcel & earn cash',
        badge: 'Earn',
        badgeTone: 'earn',
        to: '/affiliate',
        openInNewTab: true,
      },
      {
        id: 'ai-connect',
        label: 'AI Connect',
        icon: Sparkles,
        gradient: 'from-indigo-400 via-violet-500 to-fuchsia-600',
        shadow: 'shadow-violet-500/35',
        description: 'Smart profile matching',
        badge: null,
      },
      {
        id: 'creator-studio',
        label: 'Creator Studio',
        icon: Sparkles,
        gradient: 'from-amber-400 via-rose-500 to-fuchsia-600',
        shadow: 'shadow-rose-500/35',
        description: 'Creator pool & telemetry',
        badge: null,
        isLiveNotification: true,
      },
    ],
    []
  );

  const navigationItems: NavLinkItem[] = useMemo(
    () => [
      {
        to: '/network/verified',
        label: 'Verified',
        icon: ShieldCheck,
        gradient: 'from-sky-400 via-blue-500 to-blue-600',
        shadow: 'shadow-blue-500/30',
      },
      {
        to: '/network/connections',
        label: 'My Network',
        icon: Users,
        gradient: 'from-violet-400 via-purple-500 to-indigo-600',
        shadow: 'shadow-purple-500/30',
      },
      {
        to: '/network/skill-swap',
        label: 'Skill Swap',
        icon: ArrowUpDown,
        gradient: 'from-emerald-400 via-teal-500 to-green-600',
        shadow: 'shadow-emerald-500/30',
      },
      {
        to: '/network/articles',
        label: 'Articles & Drafts',
        icon: BookOpen,
        gradient: 'from-blue-400 via-sky-500 to-indigo-500',
        shadow: 'shadow-sky-500/30',
      },
      {
        to: '/saved-jobs',
        label: 'Saved Items',
        icon: Bookmark,
        gradient: 'from-amber-400 via-orange-500 to-amber-600',
        shadow: 'shadow-amber-500/30',
      },
      {
        to: '/profile/analytics',
        label: 'My Activities',
        icon: Clock,
        gradient: 'from-indigo-400 via-indigo-500 to-violet-600',
        shadow: 'shadow-indigo-500/30',
      },
      {
        to: '/profile/settings',
        label: 'Settings',
        icon: Settings,
        gradient: 'from-slate-400 via-slate-500 to-slate-700',
        shadow: 'shadow-slate-500/25',
      },
    ],
    []
  );

  const normQuery = query.trim().toLowerCase();
  const filteredPrimary = normQuery
    ? primaryItems.filter(
        (item) =>
          item.label.toLowerCase().includes(normQuery) ||
          item.description.toLowerCase().includes(normQuery)
      )
    : primaryItems;
  const filteredSecondary = normQuery
    ? secondaryItems.filter(
        (item) =>
          item.label.toLowerCase().includes(normQuery) ||
          item.description.toLowerCase().includes(normQuery)
      )
    : secondaryItems;
  const filteredLinks = normQuery
    ? navigationItems.filter((item) => item.label.toLowerCase().includes(normQuery))
    : navigationItems;

  const showWorkspaceList = workspaceOpen || normQuery.length > 0;

  const badgeToneClass = (tone?: ModuleItem['badgeTone']) => {
    if (tone === 'alert') {
      return 'bg-rose-500 text-white shadow-sm shadow-rose-500/40';
    }
    if (tone === 'earn') {
      return 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border border-emerald-400/40';
    }
    if (tone === 'accent') {
      return 'bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-400/40';
    }
    return 'bg-slate-900/10 dark:bg-white/15 text-slate-800 dark:text-slate-100';
  };

  const handleModuleClick = (e: React.MouseEvent, item: ModuleItem, itemHref: string) => {
    if (item.openInNewTab) {
      e.preventDefault();
      e.stopPropagation();
      window.open(item.to || itemHref, '_blank', 'noopener,noreferrer');
      onNavigate?.();
      return;
    }
    if (!e.ctrlKey && !e.metaKey && e.button === 0) {
      e.preventDefault();
      onNavigate?.();
      if (item.to) {
        navigate(item.to);
      } else if (item.isLiveLink) {
        navigate('/gamification');
      } else {
        onTabChange(item.id);
      }
    }
  };

  const renderModuleRow = (item: ModuleItem, compact = false) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    const itemHref =
      item.href ||
      item.to ||
      (item.isLiveLink ? '/gamification' : `/network?tab=${item.id}`);
    const showRedDot = item.isLiveNotification || item.hasPending;

    return (
      <a
        key={item.id}
        href={itemHref}
        target={item.openInNewTab ? '_blank' : undefined}
        rel={item.openInNewTab ? 'noopener noreferrer' : undefined}
        onClick={(e) => handleModuleClick(e, item, itemHref)}
        className={`group relative flex items-center transition-all duration-200 cursor-pointer ${
          collapsed
            ? `h-9 w-9 justify-center rounded-xl ${
                isActive ? 'scale-105' : 'hover:scale-105'
              }`
            : `w-full justify-between px-2 ${compact ? 'py-1' : 'py-1.5'} rounded-xl ${
                isActive
                  ? 'bg-gradient-to-r from-white/90 via-white/80 to-white/60 dark:from-white/25 dark:to-white/10 border border-white/90 dark:border-white/30 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.22),inset_0_1px_1px_rgba(255,255,255,1)] text-slate-900 dark:text-white'
                  : 'border border-transparent hover:bg-white/40 dark:hover:bg-white/10 text-slate-800 dark:text-slate-100'
              }`
        }`}
      >
        {collapsed && isActive && (
          <span
            aria-hidden="true"
            className="absolute -left-1.5 h-1.5 w-1.5 rounded-full bg-slate-900 dark:bg-white shadow-sm"
          />
        )}

        <div className={`flex items-center min-w-0 ${collapsed ? '' : 'gap-3'}`}>
          {/* Glossy liquid-glass squircle icon */}
          <div
            className={`relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} text-white shadow-lg ${item.shadow} ring-1 ring-white/50 transition-transform duration-200 ${
              collapsed ? 'h-10 w-10' : compact ? 'h-7 w-7' : 'h-8.5 w-8.5 group-hover:scale-105'
            }`}
            style={{ width: collapsed ? 32 : compact ? 22 : 26, height: collapsed ? 32 : compact ? 22 : 26 }}
          >
            <Icon className={collapsed ? 'h-3.5 w-3.5' : compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1 top-0.5 h-2 rounded-full bg-white/40 blur-[1px]"
            />
            {collapsed && (item.badge || showRedDot) && (
              <span
                className={`absolute -top-1.5 -right-1.5 flex items-center justify-center rounded-full text-[9px] font-black leading-none shadow-md ring-2 ring-white/90 ${
                  item.badge && item.badge.length <= 3
                    ? 'min-w-[18px] h-[18px] px-1 bg-rose-500 text-white'
                    : 'h-3 w-3 bg-rose-500'
                }`}
              >
                {item.badge && item.badge.length <= 3 ? item.badge : ''}
              </span>
            )}
          </div>

          {!collapsed && (
            <div className="flex items-center gap-1.5 min-w-0">
              <span className={`${compact ? 'text-[11px]' : 'text-[12px]'} font-semibold tracking-tight truncate`}>
                {item.label}
              </span>
              {showRedDot && (
                <span
                  className={`h-2 w-2 rounded-full ${
                    item.hasPending ? 'bg-blue-500' : 'bg-rose-500'
                  }`}
                />
              )}
            </div>
          )}
        </div>

        {!collapsed && (
          <div className="flex items-center gap-1.5 shrink-0 ml-2">
            {item.badge && (
              <span
                className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[10.5px] font-bold leading-none ${badgeToneClass(
                  item.badgeTone
                )}`}
              >
                {item.badge}
              </span>
            )}
            {item.openInNewTab && <ExternalLink className="h-3 w-3 text-slate-600/70" />}
          </div>
        )}

        {/* Collapsed hover floating glass pill */}
        {collapsed && (
          <span className="pointer-events-none absolute left-[calc(100%+14px)] top-1/2 -translate-y-1/2 z-[120] whitespace-nowrap rounded-xl border border-white/85 bg-white/85 dark:bg-slate-900/90 backdrop-blur-2xl px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white shadow-[0_10px_28px_-8px_rgba(15,23,42,0.3)] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 flex items-center gap-2">
            <span>{item.label}</span>
            {item.badge && (
              <span className="rounded-full bg-slate-900/10 dark:bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:text-slate-200">
                {item.badge}
              </span>
            )}
          </span>
        )}
      </a>
    );
  };

  return (
    <aside
      aria-label="Network navigation"
      className="relative select-none transition-all duration-300 ease-out shrink-0"
      style={{ width: collapsed ? 56 : 196, minWidth: collapsed ? 56 : 196, maxWidth: collapsed ? 56 : 196 }}
    >
      {/* True translucent floating frosted-glass capsule */}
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
        {/* Warm specular liquid-glass gradient overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[30px] bg-gradient-to-b from-white/55 via-white/15 to-white/30 dark:from-white/15 dark:via-transparent dark:to-white/5"
        />

        {/* Floating Collapse / Expand pill mounted outside right edge (never clipped) */}
        {collapsible && (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/95 bg-white/95 text-slate-800 shadow-[0_4px_14px_rgba(15,23,42,0.22)] hover:scale-110 active:scale-95 transition-transform cursor-pointer"
            style={{ position: 'absolute', right: -14, top: 20, zIndex: 40 }}
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>
        )}

        {/* Header */}
        <div
          className={`relative z-10 flex items-center mb-3.5 ${
            collapsed ? 'justify-center' : 'justify-between gap-2 px-1'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950 shadow-lg shadow-slate-900/25 ring-1 ring-white/50">
              <TalentXcelLogo iconSize={22} showText={false} theme="dark" />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-1 top-0.5 h-2 rounded-full bg-white/25 blur-[1px]"
              />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-[13px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
                  TalentXcel
                </div>
                <div className="text-[10px] font-medium text-slate-700/80 dark:text-slate-300 leading-tight truncate">
                  Network
                </div>
              </div>
            )}
          </div>

          {!collapsed && (
            <div className="flex items-center gap-1 shrink-0">
              {onCloseDrawer && (
                <button
                  type="button"
                  onClick={onCloseDrawer}
                  aria-label="Close navigation"
                  className="flex h-5.5 w-5.5 items-center justify-center rounded-full bg-slate-900/10 hover:bg-slate-900/20 text-slate-800 transition-colors cursor-pointer"
                  style={{ width: 22, height: 22 }}
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Translucent Search Pill */}
        <div className={`relative z-10 mb-3.5 ${collapsed ? 'flex justify-center' : ''}`}>
          {collapsed ? (
            <button
              type="button"
              onClick={() => {
                setCollapsed(false);
                window.setTimeout(() => searchInputRef.current?.focus(), 200);
              }}
              aria-label="Search modules"
              title="Search modules"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/55 border border-white/80 text-slate-800 hover:bg-white/80 shadow-sm transition-all cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl bg-slate-900/[0.08] dark:bg-white/10 border border-white/60 dark:border-white/15 px-3 py-2 shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]">
              <Search className="h-3.5 w-3.5 text-slate-700/80 dark:text-slate-300 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="w-full bg-transparent text-[13px] font-medium text-slate-900 dark:text-white placeholder:text-slate-700/65 dark:placeholder:text-slate-300/70 focus:outline-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="text-slate-700 hover:text-slate-950 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <span className="inline-flex items-center rounded-md bg-white/55 dark:bg-white/15 px-1.5 py-0.5 text-[10px] font-bold text-slate-700/80 dark:text-slate-200 border border-white/60">
                  ⌘K
                </span>
              )}
            </div>
          )}
        </div>

        {/* Favorites (Primary Modules — fits cleanly in 1 screen) */}
        <div className="relative z-10">
          {!collapsed && (
            <div className="px-2 mb-1.5 text-[11px] font-semibold text-slate-700/75 dark:text-slate-300/80">
              Favorites
            </div>
          )}
          <div className={`space-y-1 ${collapsed ? 'flex flex-col items-center' : ''}`}>
            {filteredPrimary.map((item) => renderModuleRow(item))}
          </div>
        </div>

        {/* Collapsible Workspace Group (keeps the glass card sleek like Image 3!) */}
        <div className="relative z-10 mt-3 pt-3 border-t border-slate-900/10 dark:border-white/15">
          {collapsed ? (
            <div className="flex flex-col items-center space-y-1">
              {secondaryItems.slice(0, 3).map((item) => renderModuleRow(item))}
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setWorkspaceOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-2 py-1 mb-1 text-[11px] font-semibold text-slate-700/80 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
              >
                <span>Workspace &amp; More ({secondaryItems.length + navigationItems.length})</span>
                {showWorkspaceList ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </button>

              {showWorkspaceList && (
                <div className="max-h-[210px] overflow-y-auto pr-0.5 space-y-0.5">
                  {filteredSecondary.map((item) => renderModuleRow(item, true))}
                  {filteredLinks.length > 0 && (
                    <div className="my-1.5 border-t border-slate-900/10 dark:border-white/10" />
                  )}
                  {filteredLinks.map((item) => {
                    const Icon = item.icon;
                    const isCurrent = location.pathname === item.to;
                    return (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => {
                          onNavigate?.();
                          navigate(item.to);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-2xl text-left transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-white/85 border border-white text-slate-900 shadow-sm'
                            : 'border border-transparent hover:bg-white/40 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`relative flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${item.gradient} text-white shadow-sm ${item.shadow} ring-1 ring-white/40`}
                            style={{ width: 26, height: 26 }}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <span className="text-[12px] font-semibold truncate">{item.label}</span>
                        </div>
                        <ChevronRight className="h-3 w-3 text-slate-500/70" />
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Bottom Inset Glass Status Card (just like Image 3's floating mini widget) */}
        {!collapsed && (
          <div className="relative z-10 mt-3 rounded-2xl border border-white/70 dark:border-white/15 bg-white/35 dark:bg-white/10 backdrop-blur-xl p-2.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xs font-black flex items-center justify-center shadow-md ring-2 ring-white/80 shrink-0">
                TX
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-bold text-slate-900 dark:text-white leading-tight truncate">
                  {connectionCount} Connections
                </div>
                <div className="text-[10.5px] font-medium text-slate-700/80 dark:text-slate-300 leading-tight truncate">
                  {articleCount} Career Articles
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onNavigate?.();
                navigate('/settings');
              }}
              aria-label="Settings"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/60 hover:bg-white/90 text-slate-700 shadow-sm transition-colors cursor-pointer shrink-0"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
