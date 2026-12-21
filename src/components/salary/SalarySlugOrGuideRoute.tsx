import React, { lazy, Suspense } from 'react';
import { useParams } from 'react-router-dom';
import { parseLpaInHandSlug } from '@/lib/seo/ctcCalculator';

const CtcInHandCalculatorPage = lazy(() => import('@/pages/seo/CtcInHandCalculatorPage'));
const SalaryGuidePage = lazy(() => import('@/pages/seo/SalaryGuidePage'));

export const SalarySlugOrGuideRoute: React.FC = () => {
  const { role } = useParams<{ role?: string }>();
  const isCtcLpa = parseLpaInHandSlug(role) !== null;

  return (
    <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Loading salary intelligence...</div>}>
      {isCtcLpa ? <CtcInHandCalculatorPage /> : <SalaryGuidePage />}
    </Suspense>
  );
};
