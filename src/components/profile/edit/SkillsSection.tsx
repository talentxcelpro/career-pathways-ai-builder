import React, { useMemo, useState } from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, X } from "lucide-react";
import { SKILL_CATEGORIES } from './skillCategories';

interface SkillsSectionProps {
  skills: string[];
  onSkillsChange: (skills: string[]) => void;
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ skills, onSkillsChange }) => {
  const [newSkill, setNewSkill] = useState("");
  const [selectedDomain, setSelectedDomain] = useState<string>("ALL");

  const addSkill = (skillToAdd?: string) => {
    const clean = (skillToAdd ?? newSkill).trim();
    if (clean && !skills.includes(clean)) {
      onSkillsChange([...skills, clean]);
      if (!skillToAdd) setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    onSkillsChange(skills.filter(skill => skill !== skillToRemove));
  };

  const suggestedSkills = useMemo(() => {
    const pool = selectedDomain === "ALL"
      ? SKILL_CATEGORIES.flatMap((c) => c.skills)
      : (SKILL_CATEGORIES.find((c) => c.name === selectedDomain)?.skills || []);

    const q = newSkill.trim().toLowerCase();
    return pool
      .filter((s) => !skills.includes(s))
      .filter((s) => !q || s.toLowerCase().includes(q))
      .slice(0, 18);
  }, [selectedDomain, newSkill, skills]);

  return (
    <Card className="border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 shadow-xs rounded-2xl">
      <CardHeader className="p-4 sm:p-5 pb-3">
        <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">Skills &amp; Expertise (All Industries &amp; Levels)</CardTitle>
        <CardDescription className="text-xs text-muted-foreground mt-0.5">
          Search or pick skills from any industry, or add your own custom skills — just like LinkedIn
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 pt-0 space-y-4">
        {skills.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-muted-foreground">
                Your selected skills ({skills.length})
              </span>
              <button
                type="button"
                onClick={() => onSkillsChange([])}
                className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:underline transition-colors"
              >
                Clear all
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 p-2.5 rounded-xl bg-slate-50/70 dark:bg-slate-950/70 border border-slate-200/60 dark:border-slate-800/60">
              {skills.map((skill, index) => (
                <Badge key={index} variant="secondary" className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-1.5">
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-slate-400 hover:text-rose-500 transition-colors"
                    aria-label={`Remove ${skill}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* LinkedIn-style Search + Industry Filter + Add */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-5">
            <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">Filter by Industry / Function</label>
            <Select value={selectedDomain} onValueChange={setSelectedDomain}>
              <SelectTrigger className="h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 shadow-xs">
                <SelectValue placeholder="All Industries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" className="text-xs font-semibold">🌐 All Industries &amp; Functions</SelectItem>
                {SKILL_CATEGORIES.map((category) => (
                  <SelectItem key={category.name} value={category.name} className="text-xs">
                    {category.emoji} {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="md:col-span-7">
            <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">Search or Add Any Skill</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="e.g. Enterprise Sales, Financial Modeling, Patient Care, Supply Chain..."
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  className="pl-8 h-9 text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 shadow-xs"
                />
              </div>
              <Button
                type="button"
                onClick={() => addSkill()}
                size="sm"
                className="h-9 px-3.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white shadow-xs shrink-0"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add
              </Button>
            </div>
          </div>
        </div>

        {/* One-Click Suggested Skills for the Selected Industry */}
        {suggestedSkills.length > 0 && (
          <div className="space-y-1.5 pt-1">
            <p className="text-[11px] font-semibold text-muted-foreground">
              Suggested skills (click to add):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {suggestedSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => addSkill(skill)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200/80 hover:border-blue-200 dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-700 transition-colors"
                >
                  <Plus className="h-3 w-3" />
                  {skill}
                </button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
