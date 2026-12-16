import React, { lazy, Suspense } from 'react';
import { useParams } from 'react-router-dom';
import {
  findProgrammaticIndustry,
  findProgrammaticLevel,
  parseRoleInCitySlug,
} from '@/config/programmaticJobsTaxonomy';

const ProgrammaticJobsHub = lazy(() => import('@/pages/seo/jobs/ProgrammaticJobsHub'));
const JobDetails = lazy(() => import('@/pages/jobs/JobDetails'));
const JobsByRoleCity = lazy(() =>
  import('@/pages/seo/jobs/JobsByRoleCity').then((m) => ({ default: m.JobsByRoleCity }))
);

export const JobSlugOrRoleCityRoute: React.FC = () => {
  const { slugOrId } = useParams<{ slugOrId: string }>();
  const isRoleInCity = !!parseRoleInCitySlug(slugOrId);

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      {isRoleInCity ? <ProgrammaticJobsHub /> : <JobDetails />}
    </Suspense>
  );
};

export const IndustryLevelOrRoleCityRoute: React.FC = () => {
  const { industrySlug, levelSlug, role, city } = useParams<{
    industrySlug?: string;
    levelSlug?: string;
    role?: string;
    city?: string;
  }>();
  const ind = findProgrammaticIndustry(industrySlug || role);
  const lvl = findProgrammaticLevel(levelSlug || city);
  const isMatrix = !!ind && !!lvl;

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      {isMatrix ? <ProgrammaticJobsHub /> : <JobsByRoleCity />}
    </Suspense>
  );
};
