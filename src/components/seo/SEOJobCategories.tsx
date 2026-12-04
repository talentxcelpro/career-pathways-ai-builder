import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

export const SEOJobCategories = () => {
  const jobRoles = [
    { name: 'Software Engineer', slug: 'software-engineer' },
    { name: 'Data Scientist', slug: 'data-scientist' },
    { name: 'Product Manager', slug: 'product-manager' },
    { name: 'DevOps Engineer', slug: 'devops-engineer' },
    { name: 'UI/UX Designer', slug: 'ui-ux-designer' },
    { name: 'Business Analyst', slug: 'business-analyst' },
    { name: 'Full Stack Developer', slug: 'full-stack-developer' },
    { name: 'Frontend Developer', slug: 'frontend-developer' },
    { name: 'Backend Developer', slug: 'backend-developer' },
    { name: 'Machine Learning Engineer', slug: 'machine-learning-engineer' }
  ];

  const jobLocations = [
    { name: 'Bangalore', slug: 'bangalore' },
    { name: 'Mumbai', slug: 'mumbai' },
    { name: 'Delhi', slug: 'delhi' },
    { name: 'Hyderabad', slug: 'hyderabad' },
    { name: 'Chennai', slug: 'chennai' },
    { name: 'Pune', slug: 'pune' },
    { name: 'Kolkata', slug: 'kolkata' },
    { name: 'Gurgaon', slug: 'gurgaon' },
    { name: 'Noida', slug: 'noida' },
    { name: 'Ahmedabad', slug: 'ahmedabad' }
  ];

  const jobSkills = [
    { name: 'JavaScript', slug: 'javascript' },
    { name: 'Python', slug: 'python' },
    { name: 'React', slug: 'react' },
    { name: 'Java', slug: 'java' },
    { name: 'AWS', slug: 'aws' },
    { name: 'Machine Learning', slug: 'machine-learning' },
    { name: 'Node.js', slug: 'nodejs' },
    { name: 'SQL', slug: 'sql' },
    { name: 'Docker', slug: 'docker' },
    { name: 'Kubernetes', slug: 'kubernetes' },
    { name: 'TypeScript', slug: 'typescript' },
    { name: 'Angular', slug: 'angular' }
  ];

  const [query, setQuery] = useState('');
  const norm = (s: string) => s.toLowerCase();
  const filteredRoles = useMemo(() => jobRoles.filter(r => norm(r.name).includes(norm(query))), [query]);
  const filteredLocations = useMemo(() => jobLocations.filter(l => norm(l.name).includes(norm(query))), [query]);
  const filteredSkills = useMemo(() => jobSkills.filter(s => norm(s.name).includes(norm(query))), [query]);

  return (
    <section className="py-8 bg-background border-t border-border/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-6">
          <h2 className="text-xl sm:text-2xl font-semibold text-foreground mb-1.5 tracking-tight">
            Explore Jobs by Category
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl mx-auto">
            Discover opportunities across roles, locations, and skill sets
          </p>
        </div>

        <div className="max-w-md mx-auto mb-6">
          <label htmlFor="seo-categories-search" className="sr-only">Search roles, locations, or skills</label>
          <input
            id="seo-categories-search"
            type="search"
            placeholder="Search roles, locations, or skills"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border border-border bg-card px-4 py-2 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground shadow-xs focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Jobs by Role */}
          <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
              <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
              Jobs by Role
            </h3>
            <div className="space-y-3">
              {filteredRoles.map((role) => (
                <Link
                  key={role.slug}
                  to={`/jobs/role/${role.slug}`}
                  className="block text-slate-600 hover:text-blue-600 transition-colors duration-200 py-1"
                >
                  {role.name} Jobs
                </Link>
              ))}
              <Link
                to="/jobs"
                className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium mt-4"
              >
                View all jobs →
              </Link>
            </div>
          </div>

          {/* Jobs by Location */}
          <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
              <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
              Jobs by Location
            </h3>
            <div className="space-y-1.5 text-xs sm:text-sm">
              {filteredLocations.map((location) => (
                <Link
                  key={location.slug}
                  to={`/jobs/location/${location.slug}`}
                  className="block text-slate-600 hover:text-green-600 transition-colors duration-200 py-1"
                >
                  Jobs in {location.name}
                </Link>
              ))}
              <Link
                to="/jobs"
                className="inline-flex items-center text-green-600 hover:text-green-700 font-medium mt-4"
              >
                View all jobs →
              </Link>
            </div>
          </div>

          {/* Jobs by Skills */}
          <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center">
              <span className="w-2 h-2 bg-primary rounded-full mr-2"></span>
              Jobs by Skills
            </h3>
            <div className="space-y-1.5 text-xs sm:text-sm">
              {filteredSkills.map((skill) => (
                <Link
                  key={skill.slug}
                  to={`/jobs/skill/${skill.slug}`}
                  className="block text-slate-600 hover:text-purple-600 transition-colors duration-200 py-1"
                >
                  {skill.name} Jobs
                </Link>
              ))}
              <Link
                to="/jobs"
                className="inline-flex items-center text-purple-600 hover:text-purple-700 font-medium mt-4"
              >
                View all jobs →
              </Link>
            </div>
          </div>
        </div>
        
        {/* Main CTA to all jobs */}
        <div className="text-center mt-5">
          <Link
            to="/jobs"
            className="inline-flex items-center px-5 py-2.5 bg-primary text-primary-foreground text-xs sm:text-sm font-medium rounded-full hover:bg-primary/90 transition-colors"
          >
            Browse All Jobs
            <span className="ml-2">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};