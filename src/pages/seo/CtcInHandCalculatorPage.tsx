import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { SEOHead } from '@/components/seo/SEOHead';
import { SocialLogin } from '@/components/auth/SocialLogin';
import { useAuth } from '@/contexts/AuthContext';
import {
  calculateNewRegimeInHand,
  formatInr,
  parseLpaInHandSlug,
  POPULAR_CTC_LPA_TIERS,
} from '@/lib/seo/ctcCalculator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calculator, ChevronRight, Download, Lock, Sparkles } from 'lucide-react';

export const CtcInHandCalculatorPage: React.FC = () => {
  const { role } = useParams<{ role?: string }>();
  const { user } = useAuth();
  const initialLpa = parseLpaInHandSlug(role) ?? 10;
  const [lpaInput, setLpaInput] = useState<string>(String(initialLpa));
  const oneTapTriggeredRef = React.useRef(false);

  const triggerValueOneTap = (trigger: string) => {
    if (user || oneTapTriggeredRef.current || typeof window === 'undefined') return;
    oneTapTriggeredRef.current = true;
    window.dispatchEvent(new CustomEvent('txc:trigger-one-tap', {
      detail: { trigger, lpa: activeLpa },
    }));
  };

  const activeLpa = useMemo(() => {
    const parsed = parseFloat(lpaInput);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : initialLpa;
  }, [lpaInput, initialLpa]);

  const breakdown = useMemo(() => calculateNewRegimeInHand(activeLpa), [activeLpa]);
  const urlLpaLabel = parseLpaInHandSlug(role) ? String(initialLpa) : String(activeLpa);
  const canonicalUrl = parseLpaInHandSlug(role)
    ? `https://talentxcel.in/salary/${initialLpa}-lpa-in-hand-salary`
    : 'https://talentxcel.in/salary/ctc-to-in-hand-calculator';

  const seoTitle = `${urlLpaLabel} LPA In-Hand Salary in India (2026) – Monthly Take-Home, Tax & PF Breakdown | TalentXcel`;
  const seoDescription = `Calculate ${urlLpaLabel} LPA in-hand salary per month under India FY 2026-27 New Tax Regime. View exact Basic, HRA, EPF, income tax deductions, and live ${urlLpaLabel} LPA jobs.`;

  const handleDownloadOfferPdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title={seoTitle} description={seoDescription} canonical={canonicalUrl} />
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://talentxcel.in/' },
              { '@type': 'ListItem', position: 2, name: 'Salary Guides', item: 'https://talentxcel.in/salary' },
              { '@type': 'ListItem', position: 3, name: `${urlLpaLabel} LPA In-Hand Salary`, item: canonicalUrl },
            ],
          })}
        </script>
      </Helmet>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/salary" className="hover:text-primary">Salary</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-foreground font-medium">{urlLpaLabel} LPA In-Hand Salary</span>
        </nav>

        <header className="bg-card border border-border rounded-2xl p-6 sm:p-8 space-y-4">
          <Badge variant="secondary" className="gap-1 text-xs">
            <Calculator className="w-3.5 h-3.5 text-primary" />
            FY 2026-27 New Tax Regime (₹75k Std. Deduction &amp; 87A Rebate)
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {urlLpaLabel} LPA In-Hand Salary in India (2026 Breakdown)
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
            For a <strong>{activeLpa} LPA</strong> CTC, your estimated monthly take-home salary is{' '}
            <strong className="text-emerald-600 dark:text-emerald-400">{formatInr(breakdown.netMonthlyInHand)}/month</strong>{' '}
            ({formatInr(breakdown.netAnnualInHand)}/year) after EPF, Professional Tax, and Income Tax.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <label htmlFor="ctc-lpa-input" className="text-xs font-semibold text-foreground">
              Adjust Annual CTC (LPA):
            </label>
            <Input
              id="ctc-lpa-input"
              type="number"
              min={1}
              max={200}
              step={0.5}
              value={lpaInput}
              onChange={(e) => {
                setLpaInput(e.target.value);
                triggerValueOneTap('ctc_calculator_adjusted');
              }}
              className="w-28 h-9"
            />
          </div>
        </header>

        {/* Breakdown Table */}
        <section className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">Monthly &amp; Annual Salary Structure</h2>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Take-Home: {formatInr(breakdown.netMonthlyInHand)} / mo
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-6 py-3">Component</th>
                  <th className="px-6 py-3">Monthly</th>
                  <th className="px-6 py-3">Annual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="px-6 py-3 font-medium">Basic Salary (50% CTC)</td>
                  <td className="px-6 py-3">{formatInr(breakdown.basicAnnual / 12)}</td>
                  <td className="px-6 py-3">{formatInr(breakdown.basicAnnual)}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium">HRA (40% of Basic)</td>
                  <td className="px-6 py-3">{formatInr(breakdown.hraAnnual / 12)}</td>
                  <td className="px-6 py-3">{formatInr(breakdown.hraAnnual)}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium">Special Allowance</td>
                  <td className="px-6 py-3">{formatInr(breakdown.specialAllowanceAnnual / 12)}</td>
                  <td className="px-6 py-3">{formatInr(breakdown.specialAllowanceAnnual)}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 text-muted-foreground">Employee EPF Deduction</td>
                  <td className="px-6 py-3 text-amber-600">-{formatInr(breakdown.employeePfAnnual / 12)}</td>
                  <td className="px-6 py-3 text-amber-600">-{formatInr(breakdown.employeePfAnnual)}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 text-muted-foreground">Professional Tax</td>
                  <td className="px-6 py-3 text-amber-600">-{formatInr(breakdown.professionalTaxAnnual / 12)}</td>
                  <td className="px-6 py-3 text-amber-600">-{formatInr(breakdown.professionalTaxAnnual)}</td>
                </tr>
                <tr>
                  <td className="px-6 py-3 text-muted-foreground">Income Tax + 4% Cess (New Regime)</td>
                  <td className="px-6 py-3 text-rose-600">
                    -{formatInr((breakdown.incomeTaxAnnual + breakdown.cessAnnual) / 12)}
                  </td>
                  <td className="px-6 py-3 text-rose-600">
                    -{formatInr(breakdown.incomeTaxAnnual + breakdown.cessAnnual)}
                  </td>
                </tr>
                <tr className="bg-emerald-500/5 font-bold">
                  <td className="px-6 py-3.5 text-foreground">Net In-Hand Salary</td>
                  <td className="px-6 py-3.5 text-emerald-600 dark:text-emerald-400">
                    {formatInr(breakdown.netMonthlyInHand)}
                  </td>
                  <td className="px-6 py-3.5 text-emerald-600 dark:text-emerald-400">
                    {formatInr(breakdown.netAnnualInHand)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Conversion Gate: Download Offer PDF & View Live Jobs */}
        <section className="bg-card border border-primary/25 rounded-2xl p-6 space-y-4">
          {user ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-foreground flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Your {activeLpa} LPA Offer Breakdown &amp; Matched Jobs Ready
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Export your salary breakdown PDF or browse live {activeLpa} LPA+ verified roles.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={handleDownloadOfferPdf} className="gap-1.5">
                  <Download className="w-4 h-4" />
                  Download Offer Breakdown PDF
                </Button>
                <Link to="/jobs">
                  <Button size="sm" variant="outline">
                    View Live {activeLpa} LPA Jobs →
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-foreground">
                    Download Offer Breakdown PDF &amp; View Live {activeLpa} LPA Jobs in Your City
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Sign in in 1 click with Google or LinkedIn to export your PDF offer sheet and unlock verified {activeLpa} LPA+ openings.
                  </p>
                </div>
              </div>
              <div className="max-w-md">
                <SocialLogin variant="default" redirectTo={canonicalUrl.replace('https://talentxcel.in', '')} />
              </div>
            </div>
          )}
        </section>

        {/* Popular LPA Tiers Mesh */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">
            Popular CTC In-Hand Calculations (India 2026)
          </h2>
          <div className="flex flex-wrap gap-2">
            {POPULAR_CTC_LPA_TIERS.map((tier) => (
              <Link
                key={tier}
                to={`/salary/${tier}-lpa-in-hand-salary`}
                className="px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-medium hover:border-primary hover:text-primary transition-colors"
              >
                {tier} LPA In-Hand
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default CtcInHandCalculatorPage;
