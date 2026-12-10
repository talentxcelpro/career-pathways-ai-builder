import React, { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, X, Briefcase, Calendar } from 'lucide-react';

interface WorkExperience {
  id: string;
  company: string;
  position: string;
  employmentType?: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
  location: string;
}

const MAX_EXPERIENCES = 12;

interface ProfessionalDetailsSectionProps {
  formData: {
    industry: string;
    experience_years: number;
    current_company: string;
    work_experiences?: WorkExperience[];
  };
  onFieldChange: (field: string, value: string | number | WorkExperience[]) => void;
}

export const ProfessionalDetailsSection: React.FC<ProfessionalDetailsSectionProps> = ({ 
  formData, 
  onFieldChange 
}) => {
  const [workExperiences, setWorkExperiences] = useState<WorkExperience[]>(
    (formData.work_experiences || []).map(exp => ({
      ...exp,
      isCurrent: Boolean(exp.isCurrent ?? (exp as any).is_current ?? false)
    }))
  );

  // Sync state if parent formData loads asynchronously from server
  useEffect(() => {
    if (formData.work_experiences && formData.work_experiences.length > 0) {
      setWorkExperiences(
        formData.work_experiences.map(exp => ({
          ...exp,
          isCurrent: Boolean(exp.isCurrent ?? (exp as any).is_current ?? false)
        }))
      );
    }
  }, [formData.work_experiences]);

  const addExperience = () => {
    if (workExperiences.length >= MAX_EXPERIENCES) return;
    const newExperience: WorkExperience = {
      id: Date.now().toString(),
      company: '',
      position: '',
      employmentType: 'Full-Time',
      startDate: '',
      endDate: '',
      isCurrent: false,
      description: '',
      location: ''
    };
    setWorkExperiences(prev => {
      const updated = [...prev, newExperience];
      onFieldChange('work_experiences', updated);
      return updated;
    });
  };

  const removeExperience = (id: string) => {
    setWorkExperiences(prev => {
      const updated = prev.filter(exp => exp.id !== id);
      onFieldChange('work_experiences', updated);
      return updated;
    });
  };

  const updateExperience = (id: string, updates: Partial<WorkExperience>) => {
    setWorkExperiences(prev => {
      const updated = prev.map(exp => 
        exp.id === id ? { ...exp, ...updates } : exp
      );
      onFieldChange('work_experiences', updated);
      return updated;
    });
  };

  return (
    <div className="space-y-4">
      {/* Basic Professional Info */}
      <Card className="border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 shadow-xs rounded-2xl">
        <CardHeader className="p-4 sm:p-5 pb-3">
          <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">Industry & Experience</CardTitle>
          <CardDescription className="text-xs text-muted-foreground mt-0.5">Your industry and overall career trajectory</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-0 space-y-3.5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">Industry</label>
              <Select 
                value={formData.industry} 
                onValueChange={(value) => onFieldChange('industry', value)}
              >
                <SelectTrigger className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 shadow-xs">
                  <SelectValue placeholder="Select industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Technology">Technology &amp; IT</SelectItem>
                  <SelectItem value="Finance">Banking &amp; Financial Services</SelectItem>
                  <SelectItem value="Healthcare">Healthcare &amp; Hospitals</SelectItem>
                  <SelectItem value="Pharmaceuticals">Pharmaceuticals &amp; Biotech</SelectItem>
                  <SelectItem value="Sales">Sales &amp; Business Development</SelectItem>
                  <SelectItem value="Marketing">Marketing, Advertising &amp; PR</SelectItem>
                  <SelectItem value="Consulting">Consulting &amp; Advisory</SelectItem>
                  <SelectItem value="Human Resources">Human Resources &amp; Staffing</SelectItem>
                  <SelectItem value="Manufacturing">Manufacturing &amp; Industrial</SelectItem>
                  <SelectItem value="Automotive">Automotive &amp; EV</SelectItem>
                  <SelectItem value="Logistics">Logistics &amp; Supply Chain</SelectItem>
                  <SelectItem value="Retail">Retail &amp; E-Commerce</SelectItem>
                  <SelectItem value="Education">Education &amp; EdTech</SelectItem>
                  <SelectItem value="Real Estate">Real Estate &amp; Construction</SelectItem>
                  <SelectItem value="Energy">Energy, Oil &amp; Utilities</SelectItem>
                  <SelectItem value="Telecommunications">Telecommunications</SelectItem>
                  <SelectItem value="Hospitality">Hospitality &amp; Tourism</SelectItem>
                  <SelectItem value="Legal">Legal &amp; Compliance</SelectItem>
                  <SelectItem value="Media">Media &amp; Entertainment</SelectItem>
                  <SelectItem value="Government">Government &amp; Public Sector</SelectItem>
                  <SelectItem value="Non-profit">Non-profit &amp; Social Impact</SelectItem>
                  <SelectItem value="Agriculture">Agriculture &amp; Food</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">Total Years of Experience</label>
              <Input
                type="number"
                value={formData.experience_years}
                onChange={(e) => onFieldChange('experience_years', parseInt(e.target.value) || 0)}
                placeholder="5"
                min="0"
                max="50"
                className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 shadow-xs"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {[
                  { label: 'Intern / Fresher', yrs: 0 },
                  { label: 'Associate (1-3y)', yrs: 2 },
                  { label: 'Mid-Level (4-7y)', yrs: 5 },
                  { label: 'Senior / Manager (8-12y)', yrs: 10 },
                  { label: 'Director / VP / CXO (15y+)', yrs: 15 },
                ].map((lvl) => (
                  <button
                    key={lvl.label}
                    type="button"
                    onClick={() => onFieldChange('experience_years', lvl.yrs)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors ${
                      formData.experience_years === lvl.yrs
                        ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800'
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">Current Company</label>
              <Input
                value={formData.current_company}
                onChange={(e) => onFieldChange('current_company', e.target.value)}
                placeholder="Company name"
                className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 shadow-xs"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Work Experience Section */}
      <Card className="border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 shadow-xs rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 sm:p-5 pb-3">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-blue-600" />
              Work Experience ({workExperiences.length}/{MAX_EXPERIENCES} Companies)
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Add up to 12 current and past companies with exact start/end dates (day, month &amp; year)
            </CardDescription>
          </div>
          <Button 
            type="button"
            onClick={addExperience}
            disabled={workExperiences.length >= MAX_EXPERIENCES}
            size="sm"
            className="h-8 px-3 text-xs font-semibold rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200/60 dark:border-blue-900/60 shadow-xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Company
          </Button>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-0 space-y-4">
          {workExperiences.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Briefcase className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No work experience added yet</p>
              <p className="text-sm">Click "Add Experience" to get started</p>
            </div>
          ) : (
            workExperiences.map((experience, index) => (
              <div key={experience.id} className="space-y-4">
                {index > 0 && <Separator />}
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      Experience {index + 1}
                    </Badge>
                    {experience.isCurrent && (
                      <Badge variant="default" className="text-xs">
                        Current
                      </Badge>
                    )}
                  </div>
                  <Button
                    onClick={() => removeExperience(experience.id)}
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Company Name *</label>
                    <Input
                      value={experience.company}
                      onChange={(e) => updateExperience(experience.id, { company: e.target.value })}
                      placeholder="e.g. Google, Microsoft, Startup Inc."
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Job Title *</label>
                    <Input
                      value={experience.position}
                      onChange={(e) => updateExperience(experience.id, { position: e.target.value })}
                      placeholder="e.g. Software Engineer, Marketing Manager"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Employment Type</label>
                    <Select
                      value={experience.employmentType || 'Full-Time'}
                      onValueChange={(val) => updateExperience(experience.id, { employmentType: val })}
                    >
                      <SelectTrigger className="h-9 text-xs sm:text-sm">
                        <SelectValue placeholder="Select employment type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Full-Time">Full-Time</SelectItem>
                        <SelectItem value="Part-Time">Part-Time</SelectItem>
                        <SelectItem value="Contract">Contract / Consulting</SelectItem>
                        <SelectItem value="Internship">Internship / Trainee</SelectItem>
                        <SelectItem value="Self-Employed">Self-Employed / Founder</SelectItem>
                        <SelectItem value="Advisory">Board / Advisory</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Start Date (Day / Month / Year)</label>
                    <Input
                      type="date"
                      value={experience.startDate ? (experience.startDate.length === 7 ? `${experience.startDate}-01` : experience.startDate) : ''}
                      onChange={(e) => updateExperience(experience.id, { startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">End Date (Day / Month / Year)</label>
                    <div className="space-y-2">
                      <Input
                        type="date"
                        value={experience.isCurrent ? '' : (experience.endDate ? (experience.endDate.length === 7 ? `${experience.endDate}-01` : experience.endDate) : '')}
                        onChange={(e) => updateExperience(experience.id, { endDate: e.target.value })}
                        disabled={Boolean(experience.isCurrent)}
                        className={experience.isCurrent ? "bg-slate-100 dark:bg-slate-800/60 cursor-not-allowed opacity-75" : ""}
                      />
                      <label className="flex items-center space-x-2 text-sm cursor-pointer select-none py-1 group">
                        <input
                          type="checkbox"
                          checked={Boolean(experience.isCurrent)}
                          onChange={(e) => {
                            const isNowCurrent = e.target.checked;
                            updateExperience(experience.id, {
                              isCurrent: isNowCurrent,
                              endDate: isNowCurrent ? '' : experience.endDate
                            });
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        />
                        <span className="font-medium text-slate-700 dark:text-slate-200 group-hover:text-blue-600 transition-colors">
                          I currently work here
                        </span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Location</label>
                    <Input
                      value={experience.location}
                      onChange={(e) => updateExperience(experience.id, { location: e.target.value })}
                      placeholder="e.g. New York, NY or Remote"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm font-medium mb-2 block">Description</label>
                    <Textarea
                      value={experience.description}
                      onChange={(e) => updateExperience(experience.id, { description: e.target.value })}
                      placeholder="Describe your key responsibilities, achievements, and impact in this role..."
                      rows={3}
                      className="resize-none"
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};