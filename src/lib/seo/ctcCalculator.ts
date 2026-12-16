// src/lib/seo/ctcCalculator.ts
// Indian FY 2026-27 New Tax Regime CTC-to-In-Hand Salary Calculator

export interface CtcBreakdown {
  lpa: number;
  annualCtc: number;
  basicAnnual: number;
  hraAnnual: number;
  specialAllowanceAnnual: number;
  employerPfAnnual: number;
  employeePfAnnual: number;
  professionalTaxAnnual: number;
  taxableIncome: number;
  incomeTaxAnnual: number;
  cessAnnual: number;
  totalDeductionsAnnual: number;
  netAnnualInHand: number;
  netMonthlyInHand: number;
  monthlyGross: number;
}

export const POPULAR_CTC_LPA_TIERS = [
  '3', '3.5', '4', '4.5', '5', '6', '7.5', '8', '10', '12', '15', '18', '20', '25', '30', '35', '40', '50',
];

export function calculateNewRegimeInHand(lpa: number): CtcBreakdown {
  const safeLpa = Math.max(1, Math.min(200, Number.isFinite(lpa) ? lpa : 10));
  const annualCtc = Math.round(safeLpa * 100000);
  const basicAnnual = Math.round(annualCtc * 0.5);
  const hraAnnual = Math.round(basicAnnual * 0.4);
  const employerPfAnnual = Math.round(Math.min(basicAnnual, 180000) * 0.12);
  const employeePfAnnual = employerPfAnnual;
  const grossAnnual = Math.max(0, annualCtc - employerPfAnnual);
  const specialAllowanceAnnual = Math.max(0, grossAnnual - basicAnnual - hraAnnual);
  const professionalTaxAnnual = annualCtc >= 300000 ? 2400 : 0;

  // FY 2026-27 New Tax Regime: ₹75,000 standard deduction
  const standardDeduction = 75000;
  const taxableIncome = Math.max(0, grossAnnual - standardDeduction);

  // Slabs: 0-4L: 0%, 4-8L: 5%, 8-12L: 10%, 12-16L: 15%, 16-20L: 20%, 20-24L: 25%, 24L+: 30%
  let tax = 0;
  if (taxableIncome > 400000) {
    tax += Math.min(taxableIncome - 400000, 400000) * 0.05;
  }
  if (taxableIncome > 800000) {
    tax += Math.min(taxableIncome - 800000, 400000) * 0.10;
  }
  if (taxableIncome > 1200000) {
    tax += Math.min(taxableIncome - 1200000, 400000) * 0.15;
  }
  if (taxableIncome > 1600000) {
    tax += Math.min(taxableIncome - 1600000, 400000) * 0.20;
  }
  if (taxableIncome > 2000000) {
    tax += Math.min(taxableIncome - 2000000, 400000) * 0.25;
  }
  if (taxableIncome > 2400000) {
    tax += (taxableIncome - 2400000) * 0.30;
  }

  // Section 87A Rebate: zero tax if taxable income <= ₹12,00,000
  if (taxableIncome <= 1200000) {
    tax = 0;
  }

  const incomeTaxAnnual = Math.round(tax);
  const cessAnnual = Math.round(incomeTaxAnnual * 0.04);
  const totalDeductionsAnnual = employeePfAnnual + professionalTaxAnnual + incomeTaxAnnual + cessAnnual;
  const netAnnualInHand = Math.max(0, grossAnnual - totalDeductionsAnnual);
  const netMonthlyInHand = Math.round(netAnnualInHand / 12);
  const monthlyGross = Math.round(grossAnnual / 12);

  return {
    lpa: safeLpa,
    annualCtc,
    basicAnnual,
    hraAnnual,
    specialAllowanceAnnual,
    employerPfAnnual,
    employeePfAnnual,
    professionalTaxAnnual,
    taxableIncome,
    incomeTaxAnnual,
    cessAnnual,
    totalDeductionsAnnual,
    netAnnualInHand,
    netMonthlyInHand,
    monthlyGross,
  };
}

export function formatInr(amount: number): string {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function parseLpaInHandSlug(slug?: string): number | null {
  if (!slug) return null;
  const m = slug.toLowerCase().trim().match(/^(\d+(?:\.\d+)?)-lpa-in-hand-salary$/);
  if (!m) return null;
  const val = parseFloat(m[1]);
  return Number.isFinite(val) && val > 0 ? val : null;
}
