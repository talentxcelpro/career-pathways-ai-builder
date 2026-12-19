/**
 * scripts/generate-aggregator-feed.ts
 * Generates an aggregator-compliant XML job feed (Jooble, Adzuna, Talent.com, Jora, Careerjet)
 * at public/feeds/feed-jobs-aggregator.xml containing individual live India-first job postings
 * pointing directly to https://talentxcel.in/jobs/<seo_slug>.
 */
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://dthlgsnakhoftinssokm.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR0aGxnc25ha2hvZnRpbnNzb2ttIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA4NTMyODksImV4cCI6MjA2NjQyOTI4OX0.PLs-kisnVaPMd6NvO-jL15Qwi0jpheplnCAuFnVYarc';

function getEnvValue(key: string): string | undefined {
  if (process.env[key]) return process.env[key];
  const envFile = resolve(process.cwd(), '.env.local');
  if (!existsSync(envFile)) return undefined;
  const line = readFileSync(envFile, 'utf8')
    .split('\n')
    .find((l) => l.startsWith(`${key}=`));
  return line ? line.split('=').slice(1).join('=').trim().replace(/^['"]|['"]$/g, '') : undefined;
}

function cdata(value: unknown): string {
  const clean = String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\]\]>/g, ']]]]><![CDATA[>')
    .trim();
  return `<![CDATA[${clean}]]>`;
}

const INDIA_RE =
  /india|bengaluru|bangalore|mumbai|delhi|hyderabad|pune|chennai|noida|gurgaon|gurugram|kolkata|ahmedabad|jaipur|lucknow|chandigarh|kochi|indore|bhopal|nagpur|varanasi|trichy|salem|calicut|patiala|belgaum|coimbatore|surat|vadodara|jamshedpur|raipur|nashik|mangalore|thrissur|ranchi|patna|guwahati|visakhapatnam|madurai|thiruvananthapuram/i;

function formatSalary(job: any): string {
  const min = Number(job.salary_min || 0);
  const max = Number(job.salary_max || 0) || min;
  if (!min || min <= 0) return '';
  const currency = String(job.salary_currency || 'INR').toUpperCase();
  const freq = String(job.salary_frequency || job.salary_unit || '').toLowerCase();
  const unit = freq.includes('month') || (currency === 'INR' && min < 150000) ? 'month' : 'year';
  return `${currency} ${min.toLocaleString('en-IN')} - ${max.toLocaleString('en-IN')} / ${unit}`;
}

export async function generateAggregatorFeed() {
  const supabaseUrl =
    getEnvValue('VITE_SUPABASE_URL') || getEnvValue('TX_SUPABASE_URL') || DEFAULT_SUPABASE_URL;
  const supabaseKey =
    getEnvValue('SUPABASE_SERVICE_ROLE_KEY') ||
    getEnvValue('TALENTXCEL_SERVICE_ROLE_KEY') ||
    getEnvValue('SUPABASE_SERVICE_KEY') ||
    getEnvValue('VITE_SUPABASE_ANON_KEY') ||
    DEFAULT_SUPABASE_ANON_KEY;

  const supabase = createClient(supabaseUrl, supabaseKey);

  const pageSize = 1000;
  let allJobs: any[] = [];
  for (let offset = 0; offset < 5000; offset += pageSize) {
    const { data, error } = await supabase
      .from('jobs_live')
      .select(
        'id, seo_slug, title, company_name, location, location_city, location_state, description, salary_min, salary_max, salary_currency, salary_frequency, salary_unit, employment_type, category, industry, posted_at, created_at'
      )
      .order('posted_at', { ascending: false, nullsFirst: false })
      .range(offset, offset + pageSize - 1);

    if (error) {
      console.error('Error fetching jobs_live:', error.message);
      break;
    }
    if (!data || data.length === 0) break;
    allJobs.push(...data);
    if (data.length < pageSize) break;
  }

  // Keep valid jobs with non-empty slug & title; strictly prioritize India jobs first
  const seen = new Set<string>();
  const indiaJobs: any[] = [];
  for (const j of allJobs) {
    const slug = String(j.seo_slug || j.id || '').trim();
    const title = String(j.title || '').trim();
    const desc = String(j.description || '').trim();
    if (!slug || !title || desc.length < 40) continue;
    if (seen.has(slug)) continue;
    const locStr = `${j.location || ''} ${j.location_city || ''} ${j.location_state || ''} ${slug}`;
    if (!INDIA_RE.test(locStr)) continue;
    seen.add(slug);
    indiaJobs.push(j);
  }

  const nowIso = new Date().toISOString();
  const itemsXml = indiaJobs
    .slice(0, 2500)
    .map((j) => {
      const slug = String(j.seo_slug || j.id).trim();
      const city = String(j.location_city || '').trim() || String(j.location || '').split(',')[0].trim() || 'India';
      const state = String(j.location_state || '').trim();
      const dateStr = String(j.posted_at || j.created_at || nowIso).split('T')[0];
      const salary = formatSalary(j);
      const jobType = String(j.employment_type || 'Full-time').trim();
      const category = String(j.category || j.industry || 'General').trim();
      const desc = String(j.description || '').slice(0, 4000);
      const company = String(j.company_name || 'TalentXcel Services').trim();

      return [
        '  <job>',
        `    <title>${cdata(j.title)}</title>`,
        `    <date>${cdata(dateStr)}</date>`,
        `    <referencenumber>${cdata(j.id)}</referencenumber>`,
        `    <url>${cdata(`https://talentxcel.in/jobs/${slug}?utm_source=aggregator&utm_medium=xml_feed`)}</url>`,
        `    <company>${cdata(company)}</company>`,
        `    <city>${cdata(city)}</city>`,
        `    <state>${cdata(state)}</state>`,
        `    <country>${cdata('IN')}</country>`,
        `    <description>${cdata(desc)}</description>`,
        salary ? `    <salary>${cdata(salary)}</salary>` : '',
        `    <jobtype>${cdata(jobType)}</jobtype>`,
        `    <category>${cdata(category)}</category>`,
        '  </job>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<source>',
    '  <publisher>TalentXcel</publisher>',
    '  <publisherurl>https://talentxcel.in</publisherurl>',
    `  <lastBuildDate>${nowIso}</lastBuildDate>`,
    itemsXml,
    '</source>',
    '',
  ].join('\n');

  const outDir = resolve(process.cwd(), 'public', 'feeds');
  mkdirSync(outDir, { recursive: true });
  const outPath = resolve(outDir, 'feed-jobs-aggregator.xml');
  writeFileSync(outPath, xml, 'utf8');
  console.log(`✓ Generated ${outPath} with ${Math.min(indiaJobs.length, 2500)} live India job postings.`);
}

if (process.argv[1] && process.argv[1].endsWith('generate-aggregator-feed.ts')) {
  generateAggregatorFeed().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
