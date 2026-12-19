// src/config/programmaticJobsTaxonomy.ts
// Single source of truth for All-Industries & All-Career-Levels Programmatic SEO

export interface ProgrammaticIndustry {
  slug: string;
  name: string;
  shortName: string;
  keywords: string[];
  avgSalaryRange: string;
  topCities: string[];
  atsTip: string;
  summary: string;
}

export interface ProgrammaticCareerLevel {
  slug: string;
  name: string;
  shortName: string;
  minExp: number;
  maxExp: number;
  experienceKeywords: string[];
  employmentTypes?: string[];
  summary: string;
  atsTip: string;
}

export const PROGRAMMATIC_INDUSTRIES: ProgrammaticIndustry[] = [
  {
    slug: 'it-software',
    name: 'IT & Software',
    shortName: 'IT & Tech',
    keywords: ['software', 'developer', 'engineer', 'devops', 'cloud', 'data', 'ai', 'cyber', 'it ', 'qa', 'full stack'],
    avgSalaryRange: '₹6L – ₹38L / yr',
    topCities: ['Bangalore', 'Hyderabad', 'Pune', 'Noida', 'Gurgaon'],
    atsTip: 'Highlight production metrics, cloud stack, and system scale in bullet points.',
    summary: 'Explore software engineering, cloud, data science, cybersecurity, and product roles across startups and global tech enterprises.',
  },
  {
    slug: 'healthcare',
    name: 'Healthcare & Medical',
    shortName: 'Healthcare',
    keywords: ['nurse', 'doctor', 'medical', 'pharma', 'clinical', 'hospital', 'healthcare', 'pharmacist', 'therapist', 'lab'],
    avgSalaryRange: '₹3.5L – ₹28L / yr',
    topCities: ['Delhi', 'Bangalore', 'Mumbai', 'Chennai', 'Hyderabad'],
    atsTip: 'Include active medical licenses, clinical certifications, and patient-care specializations.',
    summary: 'Discover verified opportunities for doctors, registered nurses, pharmacists, clinical researchers, and hospital operations leaders.',
  },
  {
    slug: 'banking-finance',
    name: 'Banking & Finance',
    shortName: 'Banking & Finance',
    keywords: ['bank', 'finance', 'accountant', 'audit', 'tax', 'chartered', 'ca ', 'investment', 'credit', 'fintech', 'wealth', 'underwrit'],
    avgSalaryRange: '₹4.5L – ₹32L / yr',
    topCities: ['Mumbai', 'Delhi', 'Gurgaon', 'Bangalore', 'Chennai'],
    atsTip: 'List regulatory frameworks, financial modeling tools, and AUM or portfolio impact.',
    summary: 'Find verified roles in corporate banking, chartered accountancy, fintech, risk management, wealth advisory, and financial analysis.',
  },
  {
    slug: 'manufacturing',
    name: 'Manufacturing & Engineering',
    shortName: 'Manufacturing',
    keywords: ['manufacturing', 'mechanical', 'electrical', 'production', 'plant', 'quality', 'cnc', 'maintenance', 'industrial', 'automotive', 'automation'],
    avgSalaryRange: '₹3.6L – ₹24L / yr',
    topCities: ['Pune', 'Chennai', 'Ahmedabad', 'Gurgaon', 'Bangalore'],
    atsTip: 'Quantify OEE improvements, Six Sigma certifications, and CAD/PLC proficiency.',
    summary: 'Browse plant operations, mechanical design, quality assurance, EV/automotive, and industrial automation openings nationwide.',
  },
  {
    slug: 'retail-ecommerce',
    name: 'Retail & E-Commerce',
    shortName: 'Retail & E-Commerce',
    keywords: ['retail', 'ecommerce', 'e-commerce', 'store', 'merchandis', 'category', 'catalog', 'marketplace', 'pos', 'omnichannel'],
    avgSalaryRange: '₹3L – ₹22L / yr',
    topCities: ['Mumbai', 'Bangalore', 'Delhi', 'Gurgaon', 'Hyderabad'],
    atsTip: 'Showcase GMV growth, conversion lift, inventory turnover, and store KPIs.',
    summary: 'Explore category management, omnichannel retail, merchandising, marketplace operations, and store leadership positions.',
  },
  {
    slug: 'education',
    name: 'Education & EdTech',
    shortName: 'Education',
    keywords: ['teacher', 'professor', 'faculty', 'lecturer', 'academic', 'curriculum', 'edtech', 'education', 'trainer', 'counselor', 'instructor'],
    avgSalaryRange: '₹3L – ₹18L / yr',
    topCities: ['Delhi', 'Bangalore', 'Pune', 'Hyderabad', 'Jaipur'],
    atsTip: 'Detail subjects taught, student outcome metrics, and LMS or curriculum design tools.',
    summary: 'Connect with schools, universities, and EdTech platforms hiring teachers, academic counselors, trainers, and curriculum leads.',
  },
  {
    slug: 'hospitality',
    name: 'Hospitality & Travel',
    shortName: 'Hospitality',
    keywords: ['hotel', 'hospitality', 'chef', 'f&b', 'front office', 'housekeeping', 'resort', 'travel', 'tourism', 'culinary', 'guest'],
    avgSalaryRange: '₹2.8L – ₹16L / yr',
    topCities: ['Mumbai', 'Delhi', 'Goa', 'Bangalore', 'Jaipur'],
    atsTip: 'Emphasize guest satisfaction scores, revenue per available room, and service standards.',
    summary: 'Find verified openings across luxury hotels, culinary teams, travel operations, guest relations, and resort management.',
  },
  {
    slug: 'logistics',
    name: 'Logistics & Supply Chain',
    shortName: 'Logistics',
    keywords: ['logistics', 'supply chain', 'warehouse', 'fleet', 'procurement', 'dispatch', 'freight', 'shipping', 'inventory', 'import', 'export'],
    avgSalaryRange: '₹3.2L – ₹22L / yr',
    topCities: ['Mumbai', 'Delhi', 'Chennai', 'Bangalore', 'Pune'],
    atsTip: 'Highlight on-time delivery rates, ERP/WMS systems, and cost-per-shipment savings.',
    summary: 'Explore warehouse management, freight forwarding, procurement, fleet operations, and global supply chain planning careers.',
  },
  {
    slug: 'construction',
    name: 'Construction & Real Estate',
    shortName: 'Construction',
    keywords: ['civil', 'construction', 'site engineer', 'architect', 'real estate', 'structural', 'quantity surveyor', 'mep', 'bim', 'infrastructure'],
    avgSalaryRange: '₹3.5L – ₹25L / yr',
    topCities: ['Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Noida'],
    atsTip: 'Mention AutoCAD/Revit/Primavera expertise, RERA compliance, and project budgets delivered.',
    summary: 'Browse civil engineering, site supervision, architectural design, MEP, and commercial real estate development roles.',
  },
  {
    slug: 'media',
    name: 'Media, Marketing & Design',
    shortName: 'Media & Marketing',
    keywords: ['marketing', 'content', 'seo', 'social media', 'brand', 'copywriter', 'graphic', 'video', 'journalis', 'media', 'pr ', 'design'],
    avgSalaryRange: '₹3.6L – ₹24L / yr',
    topCities: ['Mumbai', 'Delhi', 'Bangalore', 'Gurgaon', 'Pune'],
    atsTip: 'Cite campaign ROAS, organic traffic growth, and links to your live portfolio.',
    summary: 'Discover performance marketing, brand strategy, content creation, PR, journalism, and visual design roles.',
  },
  {
    slug: 'government-psu',
    name: 'Government & PSU',
    shortName: 'Govt & PSU',
    keywords: ['government', 'psu', 'public sector', 'upsc', 'ssc', 'railway', 'defence', 'ias', 'civil service', 'ministry', 'municipal'],
    avgSalaryRange: '₹4L – ₹20L / yr',
    topCities: ['Delhi', 'Mumbai', 'Kolkata', 'Chennai', 'Lucknow'],
    atsTip: 'Align qualifications, exam scores, and category/domicile eligibility clearly at the top.',
    summary: 'Track verified public sector undertakings (PSU), state/central government notifications, and administrative fellowships.',
  },
  {
    slug: 'skilled-trades',
    name: 'Skilled Trades & Field Services',
    shortName: 'Skilled Trades',
    keywords: ['technician', 'electrician', 'plumber', 'welder', 'fitter', 'mechanic', 'hvac', 'driver', 'operator', 'field service', 'iti'],
    avgSalaryRange: '₹2.2L – ₹8.5L / yr',
    topCities: ['Pune', 'Chennai', 'Delhi', 'Ahmedabad', 'Mumbai'],
    atsTip: 'List ITI/diploma trade certificates, safety clearances, and equipment handled.',
    summary: 'Find verified openings for certified technicians, HVAC specialists, electricians, machine operators, and field service engineers.',
  },
];

export const PROGRAMMATIC_CAREER_LEVELS: ProgrammaticCareerLevel[] = [
  {
    slug: 'fresher-entry-level',
    name: 'Fresher & Entry-Level',
    shortName: 'Students & Freshers',
    minExp: 0,
    maxExp: 2,
    experienceKeywords: ['fresher', 'entry', '0-1', '0-2', 'graduate', 'trainee', 'junior'],
    summary: 'Launch your career with verified fresher, graduate trainee, and 0–2 year entry-level openings across all industries.',
    atsTip: 'Lead with internships, academic projects, certifications, and core domain skills.',
  },
  {
    slug: 'entry-level',
    name: 'Entry-Level (0–2 Years)',
    shortName: 'Entry-Level',
    minExp: 0,
    maxExp: 2,
    experienceKeywords: ['entry', '0-2', '1-2', 'junior', 'associate', 'fresher'],
    summary: 'Discover early-career roles tailored for professionals with 0 to 2 years of hands-on industry experience.',
    atsTip: 'Focus on measurable contributions, tools mastered, and fast ramp-up examples.',
  },
  {
    slug: 'mid-senior-level',
    name: 'Mid-Senior Level (3–8 Years)',
    shortName: 'Mid-Career & Senior',
    minExp: 3,
    maxExp: 8,
    experienceKeywords: ['mid', 'senior', '3-5', '4-7', '5-8', 'lead', 'specialist', 'manager'],
    summary: 'Step into high-impact individual contributor, team lead, and functional manager roles across 25+ sectors.',
    atsTip: 'Quantify team ownership, revenue/cost impact, and cross-functional delivery.',
  },
  {
    slug: 'director-executive',
    name: 'Director & CXO Executive',
    shortName: 'Director & CXO',
    minExp: 8,
    maxExp: 30,
    experienceKeywords: ['director', 'vp', 'vice president', 'head', 'cxo', 'chief', 'executive', 'principal', 'gm'],
    summary: 'Explore confidential and verified leadership roles for Directors, VPs, Business Heads, and C-suite executives.',
    atsTip: 'Highlight P&L ownership, org-scale transformation, and board-level strategy.',
  },
  {
    slug: 'internships',
    name: 'Internships & Apprenticeships',
    shortName: 'Internships',
    minExp: 0,
    maxExp: 1,
    experienceKeywords: ['intern', 'apprentice', 'trainee', 'summer'],
    employmentTypes: ['INTERN', 'INTERNSHIP'],
    summary: 'Gain real-world experience with paid internships and pre-placement offers (PPO) across top companies.',
    atsTip: 'Showcase coursework, portfolios, hackathons, or campus leadership clearly.',
  },
];

export const PROGRAMMATIC_TOP_ROLES = [
  { slug: 'software-engineer', name: 'Software Engineer' },
  { slug: 'accountant', name: 'Accountant' },
  { slug: 'registered-nurse', name: 'Registered Nurse' },
  { slug: 'sales-manager', name: 'Sales Manager' },
  { slug: 'business-development-manager', name: 'Business Development Manager' },
  { slug: 'business-development-executive', name: 'Business Development Executive' },
  { slug: 'sales-executive', name: 'Sales Executive' },
  { slug: 'area-sales-manager', name: 'Area Sales Manager' },
  { slug: 'customer-care-executive', name: 'Customer Care Executive' },
  { slug: 'customer-support-associate', name: 'Customer Support Associate' },
  { slug: 'telecaller', name: 'Telecaller' },
  { slug: 'academic-counselor', name: 'Academic Counselor' },
  { slug: 'mechanical-engineer', name: 'Mechanical Engineer' },
  { slug: 'data-analyst', name: 'Data Analyst' },
  { slug: 'hr-manager', name: 'HR Manager' },
  { slug: 'digital-marketing-manager', name: 'Digital Marketing Manager' },
  { slug: 'supply-chain-manager', name: 'Supply Chain Manager' },
  { slug: 'civil-engineer', name: 'Civil Engineer' },
  { slug: 'teacher', name: 'Teacher' },
  { slug: 'operations-manager', name: 'Operations Manager' },
];

export const PROGRAMMATIC_TOP_CITIES = [
  { slug: 'bangalore', name: 'Bangalore', aliases: ['bengaluru', 'bangalore'] },
  { slug: 'delhi', name: 'Delhi', aliases: ['delhi', 'new delhi', 'delhi ncr'] },
  { slug: 'mumbai', name: 'Mumbai', aliases: ['mumbai', 'navi mumbai', 'thane'] },
  { slug: 'noida', name: 'Noida', aliases: ['noida', 'greater noida'] },
  { slug: 'hyderabad', name: 'Hyderabad', aliases: ['hyderabad'] },
  { slug: 'pune', name: 'Pune', aliases: ['pune'] },
  { slug: 'chennai', name: 'Chennai', aliases: ['chennai'] },
  { slug: 'gurgaon', name: 'Gurgaon', aliases: ['gurgaon', 'gurugram'] },
  { slug: 'belgaum', name: 'Belgaum', aliases: ['belgaum', 'belagavi'] },
  { slug: 'trichy', name: 'Trichy', aliases: ['trichy', 'tiruchirappalli'] },
  { slug: 'calicut', name: 'Calicut', aliases: ['calicut', 'kozhikode'] },
  { slug: 'ranchi', name: 'Ranchi', aliases: ['ranchi'] },
  { slug: 'salem', name: 'Salem', aliases: ['salem'] },
  { slug: 'nashik', name: 'Nashik', aliases: ['nashik'] },
  { slug: 'vadodara', name: 'Vadodara', aliases: ['vadodara', 'baroda'] },
  { slug: 'coimbatore', name: 'Coimbatore', aliases: ['coimbatore'] },
  { slug: 'nagpur', name: 'Nagpur', aliases: ['nagpur'] },
  { slug: 'visakhapatnam', name: 'Visakhapatnam', aliases: ['visakhapatnam', 'vizag'] },
  { slug: 'mangalore', name: 'Mangalore', aliases: ['mangalore', 'mangaluru'] },
  { slug: 'india', name: 'India', aliases: ['india', 'remote'] },
];

export function findProgrammaticIndustry(slug?: string): ProgrammaticIndustry | undefined {
  if (!slug) return undefined;
  const s = slug.toLowerCase().trim();
  return PROGRAMMATIC_INDUSTRIES.find((i) => i.slug === s);
}

export function findProgrammaticLevel(slug?: string): ProgrammaticCareerLevel | undefined {
  if (!slug) return undefined;
  const s = slug.toLowerCase().trim();
  return PROGRAMMATIC_CAREER_LEVELS.find((l) => l.slug === s);
}

export function parseRoleInCitySlug(slug?: string): { roleSlug: string; citySlug: string } | null {
  if (!slug) return null;
  const s = slug.toLowerCase().trim();
  // Exclude real job detail slugs (--at- or trailing 8-char hex ID)
  if (s.includes('--at-') || /-[0-9a-f]{8}$/i.test(s)) return null;
  const idx = s.lastIndexOf('-in-');
  if (idx <= 1 || idx + 4 >= s.length) return null;
  const roleSlug = s.slice(0, idx);
  const citySlug = s.slice(idx + 4);
  if (!/^[a-z0-9-]+$/.test(roleSlug) || !/^[a-z-]+$/.test(citySlug)) return null;
  return { roleSlug, citySlug };
}
