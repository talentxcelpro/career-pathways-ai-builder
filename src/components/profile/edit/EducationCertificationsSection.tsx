import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, Award, Trophy, Languages, Plus, Trash2 } from "lucide-react";

export interface EducationItem {
  id: string;
  level?: string;
  institution: string;
  degree: string;
  field_of_study?: string;
  grade?: string;
  start_date?: string;
  end_date?: string;
  is_current?: boolean;
  start_year?: string;
  end_year?: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuing_org: string;
  issue_date?: string;
  expiry_date?: string;
  credential_url?: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  date?: string;
  description?: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  proficiency: string;
}

interface EducationCertificationsSectionProps {
  education: EducationItem[];
  certifications: CertificationItem[];
  awards?: AwardItem[];
  languages?: LanguageItem[];
  onEducationChange: (items: EducationItem[]) => void;
  onCertificationsChange: (items: CertificationItem[]) => void;
  onAwardsChange?: (items: AwardItem[]) => void;
  onLanguagesChange?: (items: LanguageItem[]) => void;
}

const EDUCATION_LEVELS = [
  '12th / Higher Secondary',
  'Diploma / ITI / Vocational',
  "Bachelor's Degree (B.Tech / B.Sc / B.Com / B.A / BBA)",
  "Master's Degree (M.Tech / MBA / M.Sc / M.A / M.Com)",
  'Doctorate / PhD',
  'Post-Doctoral Fellowship',
  'Other',
];

export const EducationCertificationsSection: React.FC<EducationCertificationsSectionProps> = ({
  education,
  certifications,
  awards = [],
  languages = [],
  onEducationChange,
  onCertificationsChange,
  onAwardsChange,
  onLanguagesChange,
}) => {
  const addEducation = () => {
    onEducationChange([
      ...education,
      {
        id: Date.now().toString(),
        level: "Bachelor's Degree (B.Tech / B.Sc / B.Com / B.A / BBA)",
        institution: '',
        degree: '',
        field_of_study: '',
        grade: '',
        start_date: '',
        end_date: '',
        is_current: false,
      },
    ]);
  };

  const updateEducation = (id: string, field: keyof EducationItem, val: string | boolean) => {
    onEducationChange(
      education.map((item) => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  const removeEducation = (id: string) => {
    onEducationChange(education.filter((item) => item.id !== id));
  };

  const addCertification = () => {
    onCertificationsChange([
      ...certifications,
      {
        id: Date.now().toString(),
        name: '',
        issuing_org: '',
        issue_date: '',
        expiry_date: '',
        credential_url: '',
      },
    ]);
  };

  const updateCertification = (id: string, field: keyof CertificationItem, val: string) => {
    onCertificationsChange(
      certifications.map((item) => (item.id === id ? { ...item, [field]: val } : item))
    );
  };

  const removeCertification = (id: string) => {
    onCertificationsChange(certifications.filter((item) => item.id !== id));
  };

  const addAward = () => {
    onAwardsChange?.([
      ...awards,
      { id: Date.now().toString(), title: '', issuer: '', date: '', description: '' },
    ]);
  };

  const updateAward = (id: string, field: keyof AwardItem, val: string) => {
    onAwardsChange?.(awards.map((item) => (item.id === id ? { ...item, [field]: val } : item)));
  };

  const removeAward = (id: string) => {
    onAwardsChange?.(awards.filter((item) => item.id !== id));
  };

  const addLanguage = () => {
    onLanguagesChange?.([
      ...languages,
      { id: Date.now().toString(), name: '', proficiency: 'Professional Working' },
    ]);
  };

  const updateLanguage = (id: string, field: keyof LanguageItem, val: string) => {
    onLanguagesChange?.(languages.map((item) => (item.id === id ? { ...item, [field]: val } : item)));
  };

  const removeLanguage = (id: string) => {
    onLanguagesChange?.(languages.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4">
      {/* Education Card (12th up to PhD, Date/Month/Year) */}
      <Card className="border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 shadow-xs rounded-2xl">
        <CardHeader className="p-4 sm:p-5 pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-blue-600" />
              Education (12th Onwards up to PhD)
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Add your schooling, diplomas, bachelor&apos;s, master&apos;s, and PhD with exact start &amp; completion dates
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addEducation}
            className="h-8 text-xs font-semibold rounded-lg gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Education
          </Button>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-0 space-y-4">
          {education.length === 0 ? (
            <p className="text-xs text-muted-foreground italic py-2">
              No education listed. Click &quot;Add Education&quot; to add 12th, Diploma, Degree, or PhD.
            </p>
          ) : (
            education.map((edu, idx) => (
              <div
                key={edu.id || idx}
                className="p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800/70 bg-slate-50/50 dark:bg-slate-950/40 space-y-3 relative group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Education #{idx + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeEducation(edu.id)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Education Level *
                    </Label>
                    <Select
                      value={edu.level || "Bachelor's Degree (B.Tech / B.Sc / B.Com / B.A / BBA)"}
                      onValueChange={(val) => updateEducation(edu.id, 'level', val)}
                    >
                      <SelectTrigger className="h-8 text-xs mt-1">
                        <SelectValue placeholder="Select level (12th to PhD)" />
                      </SelectTrigger>
                      <SelectContent>
                        {EDUCATION_LEVELS.map((lvl) => (
                          <SelectItem key={lvl} value={lvl} className="text-xs">{lvl}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      School / College / University *
                    </Label>
                    <Input
                      placeholder="e.g. Delhi University, IIT Bombay, DPS"
                      value={edu.institution}
                      onChange={(e) => updateEducation(edu.id, 'institution', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Degree / Board / Qualification *
                    </Label>
                    <Input
                      placeholder="e.g. CBSE Class XII, MBA, PhD in Economics"
                      value={edu.degree}
                      onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Stream / Field of Study
                    </Label>
                    <Input
                      placeholder="e.g. Commerce, Finance, Biotechnology, PCM"
                      value={edu.field_of_study || ''}
                      onChange={(e) => updateEducation(edu.id, 'field_of_study', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Start Date (Day / Month / Year)
                    </Label>
                    <Input
                      type="date"
                      value={edu.start_date || (edu.start_year ? `${edu.start_year}-06-01` : '')}
                      onChange={(e) => updateEducation(edu.id, 'start_date', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Completion Date (Day / Month / Year)
                    </Label>
                    <Input
                      type="date"
                      disabled={Boolean(edu.is_current)}
                      value={edu.is_current ? '' : (edu.end_date || (edu.end_year ? `${edu.end_year}-05-01` : ''))}
                      onChange={(e) => updateEducation(edu.id, 'end_date', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                    <label className="flex items-center gap-1.5 mt-1.5 text-[11px] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(edu.is_current)}
                        onChange={(e) => updateEducation(edu.id, 'is_current', e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                      />
                      <span>Currently Studying</span>
                    </label>
                  </div>

                  <div className="sm:col-span-2">
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Grade / Percentage / CGPA (Optional)
                    </Label>
                    <Input
                      placeholder="e.g. 8.9 CGPA or 92%"
                      value={edu.grade || ''}
                      onChange={(e) => updateEducation(edu.id, 'grade', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Certifications Card */}
      <Card className="border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 shadow-xs rounded-2xl">
        <CardHeader className="p-4 sm:p-5 pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-500" />
              Licenses &amp; Certifications
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Add industry credentials, professional licenses, and verified certificates
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addCertification}
            className="h-8 text-xs font-semibold rounded-lg gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Certification
          </Button>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 pt-0 space-y-4">
          {certifications.length === 0 ? (
            <p className="text-xs text-muted-foreground italic py-2">
              No certifications listed. Click &quot;Add Certification&quot; to display verified badges.
            </p>
          ) : (
            certifications.map((cert, idx) => (
              <div
                key={cert.id || idx}
                className="p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800/70 bg-slate-50/50 dark:bg-slate-950/40 space-y-3 relative group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Certification #{idx + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCertification(cert.id)}
                    className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Certification / License Name *
                    </Label>
                    <Input
                      placeholder="e.g. CFA Level II, Six Sigma Black Belt, PMP"
                      value={cert.name}
                      onChange={(e) => updateCertification(cert.id, 'name', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Issuing Organization *
                    </Label>
                    <Input
                      placeholder="e.g. CFA Institute, PMI, ICAI"
                      value={cert.issuing_org}
                      onChange={(e) => updateCertification(cert.id, 'issuing_org', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Issue Date (Day / Month / Year)
                    </Label>
                    <Input
                      type="date"
                      value={cert.issue_date || ''}
                      onChange={(e) => updateCertification(cert.id, 'issue_date', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Expiry Date (Optional)
                    </Label>
                    <Input
                      type="date"
                      value={cert.expiry_date || ''}
                      onChange={(e) => updateCertification(cert.id, 'expiry_date', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <Label className="text-[11px] font-medium text-muted-foreground">
                      Credential URL or License ID
                    </Label>
                    <Input
                      placeholder="https://... or Credential ID"
                      value={cert.credential_url || ''}
                      onChange={(e) => updateCertification(cert.id, 'credential_url', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Awards & Recognition Card */}
      {onAwardsChange && (
        <Card className="border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 shadow-xs rounded-2xl">
          <CardHeader className="p-4 sm:p-5 pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="h-4 w-4 text-emerald-600" />
                Awards &amp; Recognition
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                Highlight honors, president&apos;s club awards, patents, publications, and recognition
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addAward}
              className="h-8 text-xs font-semibold rounded-lg gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Award
            </Button>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 pt-0 space-y-4">
            {awards.length === 0 ? (
              <p className="text-xs text-muted-foreground italic py-2">
                No awards listed yet. Click &quot;Add Award&quot; to highlight your achievements.
              </p>
            ) : (
              awards.map((award, idx) => (
                <div
                  key={award.id || idx}
                  className="p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800/70 bg-slate-50/50 dark:bg-slate-950/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Award #{idx + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAward(award.id)}
                      className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <Label className="text-[11px] font-medium text-muted-foreground">Award Title *</Label>
                      <Input
                        placeholder="e.g. Top APAC Sales Leader"
                        value={award.title}
                        onChange={(e) => updateAward(award.id, 'title', e.target.value)}
                        className="h-8 text-xs mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] font-medium text-muted-foreground">Issued By *</Label>
                      <Input
                        placeholder="e.g. Savantis / Industry Forum"
                        value={award.issuer}
                        onChange={(e) => updateAward(award.id, 'issuer', e.target.value)}
                        className="h-8 text-xs mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-[11px] font-medium text-muted-foreground">Date Received</Label>
                      <Input
                        type="date"
                        value={award.date || ''}
                        onChange={(e) => updateAward(award.id, 'date', e.target.value)}
                        className="h-8 text-xs mt-1"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <Label className="text-[11px] font-medium text-muted-foreground">Description (Optional)</Label>
                      <Textarea
                        rows={2}
                        placeholder="Impact, recognition criteria, or milestone achieved..."
                        value={award.description || ''}
                        onChange={(e) => updateAward(award.id, 'description', e.target.value)}
                        className="text-xs mt-1"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* Languages Card */}
      {onLanguagesChange && (
        <Card className="border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 shadow-xs rounded-2xl">
          <CardHeader className="p-4 sm:p-5 pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Languages className="h-4 w-4 text-indigo-600" />
                Languages
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                Add languages you speak and your proficiency level
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addLanguage}
              className="h-8 text-xs font-semibold rounded-lg gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Language
            </Button>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 pt-0 space-y-3">
            {languages.length === 0 ? (
              <p className="text-xs text-muted-foreground italic py-2">
                No languages added yet. Click &quot;Add Language&quot; to list your spoken languages.
              </p>
            ) : (
              languages.map((lang) => (
                <div key={lang.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                  <div className="sm:col-span-6">
                    <Label className="text-[11px] font-medium text-muted-foreground">Language</Label>
                    <Input
                      placeholder="e.g. English, Hindi, German"
                      value={lang.name}
                      onChange={(e) => updateLanguage(lang.id, 'name', e.target.value)}
                      className="h-8 text-xs mt-1"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <Label className="text-[11px] font-medium text-muted-foreground">Proficiency</Label>
                    <Select
                      value={lang.proficiency || 'Professional Working'}
                      onValueChange={(val) => updateLanguage(lang.id, 'proficiency', val)}
                    >
                      <SelectTrigger className="h-8 text-xs mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Native / Bilingual" className="text-xs">Native / Bilingual</SelectItem>
                        <SelectItem value="Full Professional" className="text-xs">Full Professional</SelectItem>
                        <SelectItem value="Professional Working" className="text-xs">Professional Working</SelectItem>
                        <SelectItem value="Limited Working" className="text-xs">Limited Working</SelectItem>
                        <SelectItem value="Elementary" className="text-xs">Elementary</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeLanguage(lang.id)}
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
