// src/config/companyRecruitmentCatalog.ts
// High-CTR Company Recruitment Hubs (/company/:slug/careers-2026)

export interface CompanyRecruitmentProfile {
  slug: string;
  name: string;
  industry: string;
  searchAliases: string[];
  eligibility: string;
  selectionProcess: string;
  salaryBands: {
    fresherGet: string;
    midLevel: string;
    seniorLead: string;
  };
  topLocations: string[];
  overview: string;
}

export const COMPANY_RECRUITMENT_CATALOG: Record<string, CompanyRecruitmentProfile> = {
  'south-indian-bank': {
    slug: 'south-indian-bank',
    name: 'South Indian Bank',
    industry: 'Banking & Financial Services',
    searchAliases: ['south indian bank', 'sib'],
    eligibility: 'Graduates / Postgraduates (60%+), B.Tech/MCA for IT & Cloud Officers, CA/MBA for Credit & Relationship roles.',
    selectionProcess: 'Online Aptitude / Technical Test → Group Discussion → Personal Interview & Document Verification.',
    salaryBands: { fresherGet: '₹4.5L – ₹7.2L / yr', midLevel: '₹8L – ₹16L / yr', seniorLead: '₹18L – ₹32L / yr' },
    topLocations: ['Thrissur', 'Kochi', 'Bangalore', 'Mumbai', 'Chennai'],
    overview: 'South Indian Bank hires Probationary Officers (PO), Clerks, DevOps/Cloud Infrastructure Engineers, and Relationship Managers across Kerala and major Indian metros.',
  },
  mrpl: {
    slug: 'mrpl',
    name: 'MRPL (Mangalore Refinery & Petrochemicals)',
    industry: 'Oil, Gas & PSU Engineering',
    searchAliases: ['mrpl', 'mangalore refinery'],
    eligibility: 'B.E./B.Tech in Chemical, Mechanical, Electrical, Instrumentation, or Civil with valid GATE score for Executive/GET roles.',
    selectionProcess: 'GATE Score Shortlisting / Written Test → Group Discussion → Personal Interview & Medical Fitness.',
    salaryBands: { fresherGet: '₹11L – ₹16L / yr (CTC)', midLevel: '₹18L – ₹28L / yr', seniorLead: '₹30L – ₹45L / yr' },
    topLocations: ['Mangalore', 'Bangalore', 'Mumbai', 'Delhi'],
    overview: 'MRPL (a Schedule A Miniratna PSU under ONGC) recruits Graduate Engineer Trainees (GET), Management Trainees, and experienced refinery specialists.',
  },
  'tata-steel': {
    slug: 'tata-steel',
    name: 'Tata Steel',
    industry: 'Manufacturing, Metals & Mining',
    searchAliases: ['tata steel'],
    eligibility: 'B.E./B.Tech (Mechanical, Metallurgy, Electrical, Mining, CS) for Aspire GET; Diploma/ITI for Junior Engineer & Trade Apprentice.',
    selectionProcess: 'Online Cognitive + Technical Assessment → Technical & HR Panel Interview.',
    salaryBands: { fresherGet: '₹8.5L – ₹12.5L / yr', midLevel: '₹14L – ₹25L / yr', seniorLead: '₹28L – ₹48L / yr' },
    topLocations: ['Jamshedpur', 'Kalinganagar', 'Kolkata', 'Mumbai', 'Ranchi'],
    overview: 'Tata Steel runs flagship campus and lateral drives for Graduate Engineer Trainees (Aspire), Plant Operations, Supply Chain, and Digital Transformation.',
  },
  'jindal-steel-power': {
    slug: 'jindal-steel-power',
    name: 'Jindal Steel & Power',
    industry: 'Manufacturing, Steel & Energy',
    searchAliases: ['jindal steel', 'jspl'],
    eligibility: 'B.E./B.Tech (Metallurgy, Mechanical, Electrical, Civil) or Diploma Engineers with 60%+ aggregate.',
    selectionProcess: 'Aptitude & Domain Test → Technical Interview → HR & Plant Location Finalization.',
    salaryBands: { fresherGet: '₹5.5L – ₹9L / yr', midLevel: '₹10L – ₹20L / yr', seniorLead: '₹24L – ₹42L / yr' },
    topLocations: ['Raigarh', 'Angul', 'Salem', 'Patratu', 'Delhi NCR'],
    overview: 'Jindal Steel & Power recruits GETs, Shift Engineers, EHS Managers, and Commercial Specialists across its integrated steel and power plants.',
  },
  lnt: {
    slug: 'lnt',
    name: 'Larsen & Toubro (L&T)',
    industry: 'Engineering, Construction & Technology',
    searchAliases: ['l&t', 'larsen', 'lt technology'],
    eligibility: 'B.E./B.Tech (Civil, Mechanical, Electrical, CS/IT) with 65%+ and no active backlogs for GET; MBA for Management Trainee.',
    selectionProcess: 'Online Aptitude & Technical Test → Technical Interview → HR Interview.',
    salaryBands: { fresherGet: '₹6L – ₹8.5L / yr', midLevel: '₹11L – ₹22L / yr', seniorLead: '₹26L – ₹50L / yr' },
    topLocations: ['Mumbai', 'Chennai', 'Vadodara', 'Bangalore', 'Hyderabad'],
    overview: 'L&T and L&T Technology Services hire Graduate Engineer Trainees (GET), Site Engineers, Embedded/Cloud Engineers, and Project Managers nationwide.',
  },
  bosch: {
    slug: 'bosch',
    name: 'Bosch India',
    industry: 'Automotive, Manufacturing & Embedded Tech',
    searchAliases: ['bosch'],
    eligibility: 'B.E./B.Tech/M.Tech in ECE, EEE, Mechanical, Mechatronics, or CS; ITI/Diploma for Plant & Nashik operations.',
    selectionProcess: 'Online Technical Test → Embedded/Domain Interview → Managerial & HR Round.',
    salaryBands: { fresherGet: '₹6.5L – ₹10L / yr', midLevel: '₹12L – ₹24L / yr', seniorLead: '₹26L – ₹46L / yr' },
    topLocations: ['Bangalore', 'Nashik', 'Coimbatore', 'Pune', 'Chennai'],
    overview: 'Bosch India hires across R&D, Automotive Electronics, Mobility Software, and Manufacturing Operations in Bangalore, Nashik, Pune, and Coimbatore.',
  },
  elcot: {
    slug: 'elcot',
    name: 'ELCOT / Salem Tech & IT Parks',
    industry: 'IT Services & Electronics',
    searchAliases: ['elcot'],
    eligibility: 'B.E./B.Tech, B.Sc CS, MCA, BCA, and MBA graduates for IT Park & e-Governance partner roles.',
    selectionProcess: 'Skill Assessment / Walk-In Drive → Technical Interview → HR Offer.',
    salaryBands: { fresherGet: '₹3.5L – ₹6.5L / yr', midLevel: '₹8L – ₹16L / yr', seniorLead: '₹18L – ₹30L / yr' },
    topLocations: ['Salem', 'Chennai', 'Coimbatore', 'Trichy', 'Madurai'],
    overview: 'ELCOT IT SEZ hubs across Salem, Trichy, Coimbatore, and Chennai host fast-growing software, full-stack, and digital operations teams.',
  },
  bhel: {
    slug: 'bhel',
    name: 'BHEL (Bharat Heavy Electricals)',
    industry: 'PSU Power & Heavy Engineering',
    searchAliases: ['bhel'],
    eligibility: 'B.E./B.Tech in Mechanical, Electrical, Electronics, Civil, or Metallurgy; Diploma for Supervisor Trainee.',
    selectionProcess: 'Computer-Based Examination / GATE Score → Personal Interview.',
    salaryBands: { fresherGet: '₹10L – ₹14L / yr', midLevel: '₹16L – ₹26L / yr', seniorLead: '₹28L – ₹42L / yr' },
    topLocations: ['Trichy', 'Bhopal', 'Haridwar', 'Hyderabad', 'Delhi NCR'],
    overview: 'BHEL recruits Engineer Trainees, Supervisor Trainees, and Data/Operations Associates across Tiruchirappalli (Trichy), Bhopal, and Haridwar.',
  },
  sail: {
    slug: 'sail',
    name: 'SAIL (Steel Authority of India)',
    industry: 'PSU Steel & Manufacturing',
    searchAliases: ['sail'],
    eligibility: 'B.E./B.Tech with GATE for Management Trainee (Technical); MBA/CA for MT (Admin); Diploma for OCTT.',
    selectionProcess: 'GATE / CBT Exam → Group Discussion & Interview.',
    salaryBands: { fresherGet: '₹10L – ₹15L / yr', midLevel: '₹16L – ₹25L / yr', seniorLead: '₹26L – ₹40L / yr' },
    topLocations: ['Ranchi', 'Bokaro', 'Bhilai', 'Rourkela', 'Durgapur'],
    overview: 'SAIL hires Management Trainees, Engineers, and Digital/Marketing specialists across its plants and R&D Centre (RDCIS) in Ranchi.',
  },
  'hdfc-bank': {
    slug: 'hdfc-bank',
    name: 'HDFC Bank',
    industry: 'Banking & Financial Services',
    searchAliases: ['hdfc bank', 'hdfc'],
    eligibility: 'Graduates / MBA / CA for Relationship Manager, Credit Analyst, Branch Banking, and FinTech Engineering.',
    selectionProcess: 'Online Assessment → Panel Interview → Background Verification.',
    salaryBands: { fresherGet: '₹3.8L – ₹7.5L / yr', midLevel: '₹9L – ₹20L / yr', seniorLead: '₹22L – ₹45L / yr' },
    topLocations: ['Mumbai', 'Delhi NCR', 'Bangalore', 'Hyderabad', 'Pune'],
    overview: 'HDFC Bank hires nationwide across Retail Branch Banking, Corporate Credit, Wealth Advisory, and Digital Banking Technology.',
  },
  infosys: {
    slug: 'infosys',
    name: 'Infosys',
    industry: 'IT Services & Consulting',
    searchAliases: ['infosys'],
    eligibility: 'B.E./B.Tech/M.E./M.Tech/MCA/M.Sc (60%+) for Systems Engineer, Specialist Programmer, and Digital Specialist.',
    selectionProcess: 'Online Test (Aptitude + Coding) → Technical Interview → HR Interview.',
    salaryBands: { fresherGet: '₹3.6L – ₹9.5L / yr', midLevel: '₹10L – ₹22L / yr', seniorLead: '₹24L – ₹48L / yr' },
    topLocations: ['Bangalore', 'Pune', 'Hyderabad', 'Hubli', 'Mysuru'],
    overview: 'Infosys recruits freshers and experienced engineers across Bangalore, Pune, Hyderabad, and emerging Tier-2 campuses like Hubli and Mysuru.',
  },
  tcs: {
    slug: 'tcs',
    name: 'TCS (Tata Consultancy Services)',
    industry: 'IT Services & Consulting',
    searchAliases: ['tcs', 'tata consultancy'],
    eligibility: 'B.E./B.Tech/MCA/M.Sc/B.Sc (60%+) for TCS NQT Ninja, Digital, and Prime tracks.',
    selectionProcess: 'TCS NQT Exam → Technical + Managerial + HR Interview.',
    salaryBands: { fresherGet: '₹3.5L – ₹9L / yr', midLevel: '₹9L – ₹20L / yr', seniorLead: '₹22L – ₹45L / yr' },
    topLocations: ['Mumbai', 'Bangalore', 'Chennai', 'Nagpur', 'Visakhapatnam'],
    overview: 'TCS hires nationwide via TCS NQT and lateral drives across metros and Tier-2 hubs including Nagpur (MIHAN) and Visakhapatnam.',
  },
};

export function resolveCompanyRecruitmentProfile(slug: string): CompanyRecruitmentProfile {
  const clean = slug.toLowerCase().trim();
  if (COMPANY_RECRUITMENT_CATALOG[clean]) {
    return COMPANY_RECRUITMENT_CATALOG[clean];
  }
  const formattedName = clean
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  return {
    slug: clean,
    name: formattedName,
    industry: 'Verified Enterprise Employer',
    searchAliases: [formattedName.toLowerCase()],
    eligibility: 'Graduates, Postgraduates, Diploma holders, and experienced specialists matching role requirements.',
    selectionProcess: 'ATS Resume Screening → Technical / Domain Assessment → HR & Offer Finalization.',
    salaryBands: {
      fresherGet: '₹3.5L – ₹8L / yr',
      midLevel: '₹9L – ₹20L / yr',
      seniorLead: '₹22L – ₹42L / yr',
    },
    topLocations: ['Bangalore', 'Delhi NCR', 'Mumbai', 'Hyderabad', 'Pune'],
    overview: `${formattedName} hires verified fresher, Graduate Engineer Trainee (GET), and experienced professionals across India and remote teams.`,
  };
}
