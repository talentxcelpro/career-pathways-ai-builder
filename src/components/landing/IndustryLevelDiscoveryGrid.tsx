import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Layers, MapPin, ArrowRight } from 'lucide-react';
import {
  PROGRAMMATIC_INDUSTRIES,
  PROGRAMMATIC_CAREER_LEVELS,
} from '@/config/programmaticJobsTaxonomy';

export const IndustryLevelDiscoveryGrid: React.FC = () => {
  const featuredRoleCities = [
    { label: 'Software Engineer in Noida', href: '/jobs/software-engineer-in-noida' },
    { label: 'Accountant in Delhi', href: '/jobs/accountant-in-delhi' },
    { label: 'Registered Nurse in Bangalore', href: '/jobs/registered-nurse-in-bangalore' },
    { label: 'Sales Manager in Mumbai', href: '/jobs/sales-manager-in-mumbai' },
    { label: 'Mechanical Engineer in Pune', href: '/jobs/mechanical-engineer-in-pune' },
    { label: 'Teacher in Hyderabad', href: '/jobs/teacher-in-hyderabad' },
  ];

  return (
    <section
      aria-label="Explore Jobs by Industry and Career Level"
      className="py-8 bg-muted/30 border-t border-border/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
              Explore by Industry &amp; Career Level
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Verified opportunities across every major sector — from students and freshers to directors and CXOs.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline shrink-0"
          >
            <span>Browse all 8,300+ jobs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Career Levels Strip */}
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Browse by Career Stage</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {PROGRAMMATIC_CAREER_LEVELS.map((level) => (
              <Link
                key={level.slug}
                to={`/jobs/level/${level.slug}`}
                className="inline-flex items-center px-3 py-1.5 rounded-xl bg-muted/70 hover:bg-primary hover:text-primary-foreground border border-border text-xs font-medium text-foreground transition-colors"
              >
                {level.shortName}
              </Link>
            ))}
          </div>
        </div>

        {/* 12 Industries Grid */}
        <div className="bg-card border border-border rounded-2xl p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center gap-2 mb-3">
            <Briefcase className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Browse by Industry (All Sectors)</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {PROGRAMMATIC_INDUSTRIES.map((ind) => (
              <Link
                key={ind.slug}
                to={`/jobs/industry/${ind.slug}`}
                className="group flex flex-col justify-between p-3 rounded-xl bg-background hover:bg-muted/60 border border-border/80 hover:border-primary/40 transition-all"
              >
                <span className="text-xs sm:text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {ind.name}
                </span>
                <span className="text-[11px] text-muted-foreground mt-1">
                  {ind.avgSalaryRange}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Popular Role + City Combinations */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-muted-foreground mr-1">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            Popular Role &amp; City Hubs:
          </span>
          {featuredRoleCities.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="px-2.5 py-1 rounded-lg bg-card border border-border text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
