import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, AlertCircle, User, Camera, MapPin, Briefcase, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ProfileData {
  full_name?: string;
  title?: string;
  profile_picture_url?: string;
  about?: string;
  skills?: string[];
  location?: string;
  current_company?: string;
  email?: string;
}

interface ProfileCompletionBannerProps {
  profile: ProfileData | null;
  showFullPrompt?: boolean;
}

export const ProfileCompletionBanner: React.FC<ProfileCompletionBannerProps> = ({
  profile,
  showFullPrompt = false
}) => {
  const navigate = useNavigate();

  const completionItems = [
    { key: 'profile_picture', label: 'Photo', completed: !!profile?.profile_picture_url, icon: Camera },
    { key: 'title', label: 'Title', completed: !!profile?.title, icon: Briefcase },
    { key: 'about', label: 'About', completed: !!profile?.about && profile.about.length > 50, icon: FileText },
    { key: 'skills', label: 'Skills', completed: !!profile?.skills && profile.skills.length >= 3, icon: User },
    { key: 'location', label: 'Location', completed: !!profile?.location, icon: MapPin },
  ];

  const completedCount = completionItems.filter(item => item.completed).length;
  const totalItems = completionItems.length;
  const completionPercentage = Math.round((completedCount / totalItems) * 100);
  const isFullyComplete = completionPercentage === 100;

  if (isFullyComplete && !showFullPrompt) return null;

  return (
    <Card className={`mb-4 rounded-xl ${isFullyComplete ? 'border-emerald-200 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/70'}`}>
      <CardContent className="p-3 sm:px-4 sm:py-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {isFullyComplete ? (
              <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-slate-900">
                  {isFullyComplete ? 'Profile Complete' : `Profile Strength: ${completionPercentage}% (${completedCount}/${totalItems})`}
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {completionItems.map((item) => (
                    <span
                      key={item.key}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold border ${
                        item.completed
                          ? 'bg-emerald-100/80 text-emerald-800 border-emerald-200'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {item.completed ? '✓' : '○'} {item.label}
                    </span>
                  ))}
                </div>
              </div>
              <Progress value={completionPercentage} className="h-1.5 mt-1.5 max-w-xs" />
            </div>
          </div>

          {!isFullyComplete && (
            <Button
              size="sm"
              onClick={() => navigate('/profile/edit')}
              className="h-7 px-3 text-[11px] font-bold rounded-lg bg-blue-600 hover:bg-blue-500 text-white shrink-0"
            >
              Complete Profile →
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
