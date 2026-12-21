
import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import ProfileLayout from "@/components/profile/ProfileLayout";
import { ProfilePictureUpload } from '@/components/profile/ProfilePictureUpload';
import { SocialLinksManager } from '@/components/profile/SocialLinksManager';
import { ProfileVisibilitySettings } from '@/components/profile/ProfileVisibilitySettings';
import { useFileUpload } from '@/hooks/useFileUpload';
import { generateCustomProfileUrl } from '@/utils/profileHelpers';
import { SkillsSection } from '@/components/profile/edit/SkillsSection';
import { ResumeUploadSection } from '@/components/profile/edit/ResumeUploadSection';
import { BasicInformationSection } from '@/components/profile/edit/BasicInformationSection';
import { ProfessionalDetailsSection } from '@/components/profile/edit/ProfessionalDetailsSection';
import { EducationCertificationsSection, EducationItem, CertificationItem, AwardItem, LanguageItem } from '@/components/profile/edit/EducationCertificationsSection';
import { useAuth } from '@/contexts/AuthContext';
import { SessionStatusIndicator } from '@/components/auth/SessionStatusIndicator';

type WorkExperience = {
  id: string;
  company: string;
  position: string;
  employmentType?: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
  location: string;
};

const ProfileEdit = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: currentUser, loading: authLoading, refreshSession } = useAuth();
  const { uploadFile, uploading } = useFileUpload({
    bucket: 'resumes',
    maxSize: 50 * 1024 * 1024, // 50MB for resumes
    allowedTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  });
  const resolveAuthenticatedUser = async () => {
    if (currentUser?.id) return currentUser;
    const { data: { user } } = await supabase.auth.getUser();
    if (user) return user;
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) return session.user;
    try { await refreshSession(); } catch (_) { /* noop */ }
    for (let i = 0; i < 5; i++) {
      const { data: { session: s } } = await supabase.auth.getSession();
      if (s?.user) return s.user;
      await new Promise(r => setTimeout(r, 400));
    }
    throw new Error('Your session could not be verified. Please sign in again.');
  };

  // Get profile data
  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !authLoading && !!currentUser?.id
  });

  const [formData, setFormData] = useState({
    full_name: '',
    title: '',
    headline: '',
    location: '',
    email: '',
    phone: '',
    website: '',
    about: '',
    skills: [] as string[],
    industry: '',
    current_company: '',
    experience_years: 0,
    profile_picture_url: '',
    social_links: {} as Record<string, string>,
    profile_visibility: 'public' as 'public' | 'private' | 'connections_only',
    allow_profile_sharing: true,
    custom_profile_url: '',
    resume_url: '',
    work_experiences: [] as WorkExperience[],
    education_history: [] as EducationItem[],
    certifications: [] as CertificationItem[],
    awards: [] as AwardItem[],
    languages: [] as LanguageItem[]
  });

  const handleFieldChange = (field: string, value: string | number | boolean | unknown[] | Record<string, string>) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Update form when profile data loads
  useEffect(() => {
    if (profile) {
      let rawPic = profile.profile_picture_url || profile.profile_photo_url || '';
      if (rawPic.startsWith('?') || (!rawPic.startsWith('http') && !rawPic.startsWith('/') && !rawPic.startsWith('data:'))) {
        rawPic = '';
      }

      setFormData({
        full_name: profile.full_name || '',
        title: profile.title || '',
        headline: profile.headline || '',
        location: profile.location || '',
        email: profile.email || currentUser?.email || '',
        phone: profile.phone || '',
        website: profile.website || '',
        about: profile.about || '',
        skills: profile.skills || [],
        industry: profile.industry || '',
        current_company: profile.current_company || '',
        experience_years: profile.experience_years || 0,
        profile_picture_url: rawPic,
        social_links: (profile.social_links && typeof profile.social_links === 'object' && !Array.isArray(profile.social_links)) 
          ? profile.social_links as Record<string, string> 
          : {},
        profile_visibility: (profile.profile_visibility === 'public' || profile.profile_visibility === 'private' || profile.profile_visibility === 'connections_only') 
          ? profile.profile_visibility 
          : 'public',
        allow_profile_sharing: profile.allow_profile_sharing ?? true,
        custom_profile_url: profile.custom_profile_url || '',
        resume_url: profile.resume_url || '',
        work_experiences: ((profile.work_experiences as any[]) || []).map(exp => ({
          id: exp.id || Date.now().toString(),
          company: exp.company || '',
          position: exp.position || '',
          employmentType: exp.employmentType || exp.employment_type || 'Full-Time',
          startDate: exp.startDate || '',
          endDate: (exp.isCurrent || exp.is_current) ? '' : (exp.endDate || ''),
          isCurrent: Boolean(exp.isCurrent ?? exp.is_current ?? false),
          description: exp.description || '',
          location: exp.location || ''
        })),
        education_history: Array.isArray((profile as any).education_history) ? (profile as any).education_history : [],
        certifications: Array.isArray((profile as any).preferences?.certifications) ? (profile as any).preferences.certifications : [],
        awards: Array.isArray((profile as any).preferences?.awards) ? (profile as any).preferences.awards : [],
        languages: Array.isArray((profile as any).preferences?.languages) ? (profile as any).preferences.languages : []
      });

      // Auto-heal missing or corrupted avatar from storage if user uploaded one previously
      if (!rawPic && currentUser?.id) {
        supabase.storage.from('avatars').list(currentUser.id).then(({ data: files }) => {
          if (files && files.length > 0) {
            const sorted = files.sort((a, b) => new Date(b.created_at || b.updated_at || 0).getTime() - new Date(a.created_at || a.updated_at || 0).getTime());
            const newest = sorted[0];
            if (newest) {
              const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(`${currentUser.id}/${newest.name}`);
              if (publicUrl) {
                setFormData(prev => ({
                  ...prev,
                  profile_picture_url: publicUrl
                }));
                // Heal in database silently
                supabase.from('profiles').update({
                  profile_picture_url: publicUrl,
                  profile_photo_url: publicUrl
                }).eq('id', currentUser.id);
              }
            }
          }
        }).catch(err => console.warn('Avatar auto-heal check notice:', err));
      }
    }
  }, [profile, currentUser?.id, currentUser?.email]);

  // Save profile mutation
  const saveProfileMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const activeUser = await resolveAuthenticatedUser();

      // Normalize work experiences
      const normalizedWorkExperiences = (data.work_experiences || []).slice(0, 12).map(exp => ({
        id: exp.id || Date.now().toString(),
        company: exp.company || '',
        position: exp.position || '',
        employmentType: exp.employmentType || 'Full-Time',
        startDate: exp.startDate || '',
        endDate: exp.isCurrent ? '' : (exp.endDate || ''),
        isCurrent: Boolean(exp.isCurrent),
        description: exp.description || '',
        location: exp.location || ''
      }));

      // Validate and clean picture URL
      let cleanPictureUrl = (data.profile_picture_url && (data.profile_picture_url.startsWith('http') || data.profile_picture_url.startsWith('/') || data.profile_picture_url.startsWith('data:')))
        ? data.profile_picture_url.trim()
        : null;

      // If still missing, check storage for any existing uploaded avatar
      if (!cleanPictureUrl && activeUser.id) {
        try {
          const { data: files } = await supabase.storage.from('avatars').list(activeUser.id);
          if (files && files.length > 0) {
            const sorted = files.sort((a, b) => new Date(b.created_at || b.updated_at || 0).getTime() - new Date(a.created_at || a.updated_at || 0).getTime());
            if (sorted[0]) {
              const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(`${activeUser.id}/${sorted[0].name}`);
              if (publicUrl) cleanPictureUrl = publicUrl;
            }
          }
        } catch (_) { /* ignore */ }
      }

      // 1. Synchronize affirmative consent record with profile_visibility via authorized RPC
      if (data.profile_visibility) {
        try {
          const isPublicConsent = (data.profile_visibility || 'public') === 'public';
          await supabase.rpc('set_public_profile_consent', {
            p_granted: isPublicConsent,
            p_visibility: data.profile_visibility || 'public',
            p_source: 'profile_settings'
          });
        } catch (consentErr) {
          console.warn('Consent RPC update notice:', consentErr);
        }
      }

      // 2. Synchronize auth user metadata so session-based avatars and names update immediately
      try {
        await supabase.auth.updateUser({
          data: {
            ...(data.full_name?.trim() ? { full_name: data.full_name.trim() } : {}),
            ...(cleanPictureUrl ? { 
              avatar_url: cleanPictureUrl,
              picture: cleanPictureUrl,
              profile_picture_url: cleanPictureUrl
            } : {})
          }
        });
      } catch (authErr) {
        console.warn('Auth metadata sync notice:', authErr);
      }

      // 3. Build safe update payload strictly matching user-permitted CLS columns
      // (NEVER include updated_at, created_at, id, or system columns to avoid Postgres 42501 error)
      const updatePayload: Record<string, any> = {
        full_name: data.full_name?.trim() || null,
        title: data.title?.trim() || null,
        headline: data.headline?.trim() || null,
        location: data.location?.trim() || null,
        phone: data.phone?.trim() || null,
        website: data.website?.trim() || null,
        about: data.about?.trim() || null,
        skills: Array.isArray(data.skills) ? data.skills : [],
        industry: data.industry?.trim() || null,
        current_company: data.current_company?.trim() || null,
        experience_years: typeof data.experience_years === 'number' ? data.experience_years : Number(data.experience_years) || 0,
        profile_picture_url: cleanPictureUrl,
        profile_photo_url: cleanPictureUrl,
        resume_url: data.resume_url?.trim() || null,
        work_experiences: normalizedWorkExperiences,
        education_history: Array.isArray(data.education_history) ? data.education_history : [],
        preferences: {
          ...((profile?.preferences && typeof profile.preferences === 'object' && !Array.isArray(profile.preferences)) ? (profile.preferences as Record<string, any>) : {}),
          certifications: Array.isArray(data.certifications) ? data.certifications : [],
          awards: Array.isArray(data.awards) ? data.awards : [],
          languages: Array.isArray(data.languages) ? data.languages : [],
        },
      };

      if (data.email && data.email.trim()) {
        updatePayload.email = data.email.trim();
      }

      // Try to update existing profile first
      const { data: updated, error: updateError } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', activeUser.id)
        .select()
        .maybeSingle();

      if (updateError) {
        console.error('Profile update failed:', updateError);
        throw updateError;
      }

      if (updated) {
        return updated;
      }

      // If no existing profile, create one with required fields (for new users)
      const fallbackUsername = (data.full_name?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user') + '_' + activeUser.id.slice(0, 6);
      let finalUsername = profile?.username as string | undefined;
      if (!finalUsername) {
        try {
          const sourceName = data.full_name || activeUser.user_metadata?.full_name || activeUser.email?.split('@')[0] || 'user';
          const { data: genUsername } = await supabase.rpc('generate_username_from_name', { full_name: sourceName });
          finalUsername = (genUsername as unknown as string) || fallbackUsername;
        } catch (_) {
          finalUsername = fallbackUsername;
        }
      }

      const insertData = {
        id: activeUser.id,
        username: finalUsername || fallbackUsername,
        ...updatePayload
      };

      const { data: inserted, error: insertError } = await supabase
        .from('profiles')
        .insert(insertData)
        .select()
        .single();

      if (insertError) {
        // If username or custom_profile_url collided, append random suffix and retry
        if (insertError.code === '23505') {
          insertData.username = `${fallbackUsername}_${Math.floor(Math.random() * 1000)}`;
          delete insertData.custom_profile_url;
          const { data: retryInserted, error: retryInsertErr } = await supabase
            .from('profiles')
            .insert(insertData)
            .select()
            .single();
          if (retryInsertErr) throw retryInsertErr;
          return retryInserted;
        }
        console.error('Profile insert failed:', insertError);
        throw insertError;
      }
      return inserted;
    },
    onSuccess: (savedData: any) => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      queryClient.invalidateQueries({ queryKey: ['live-user-profile-card'] });
      queryClient.invalidateQueries({ queryKey: ['network-feed'] });
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });

      // Trigger authenticated edge cache purge & IndexNow search discovery webhook
      try {
        const username = savedData?.username || profile?.username;
        const userId = currentUser?.id || savedData?.id;
        const isPublic = formData.profile_visibility === 'public';
        const action = isPublic ? 'update' : 'revoke';

        supabase.auth.getSession().then(({ data: { session } }) => {
          if (session?.access_token && (username || userId)) {
            fetch('/api/notify-search-engines', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session.access_token}`,
              },
              body: JSON.stringify({ username, userId, action }),
            }).catch(() => {});
          }
        }).catch(() => {});
      } catch {
        // non-blocking background notification
      }

      navigate('/profile');
    },
    onError: (error: unknown) => {
      console.error('Save error:', error);
      const profileError = error as { message?: string; details?: string; hint?: string };
      toast({
        title: "Error saving profile",
        description: profileError.message || profileError.details || profileError.hint || "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleResumeUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const activeUser = await resolveAuthenticatedUser();
      const url = await uploadFile(file, activeUser.id);
      setFormData(prev => ({ ...prev, resume_url: url }));
      
      toast({
        title: "Resume uploaded successfully!",
        description: "Your resume has been uploaded and linked to your profile.",
      });
    } catch (error) {
      console.error('Error uploading resume:', error);
      toast({
        title: "Upload failed",
        description: "There was an error uploading your resume. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSave = () => {
    if (!formData.full_name.trim()) {
      toast({
        title: "Name required",
        description: "Please enter your full name.",
        variant: "destructive",
      });
      return;
    }

    if (authLoading) {
      toast({
        title: "Still signing you in",
        description: "Please wait a moment while we restore your session.",
      });
      return;
    }

    saveProfileMutation.mutate(formData);
  };

  if (authLoading || isLoading) {
    return (
      <ProfileLayout title="Edit Profile" description="Update your professional information">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </ProfileLayout>
    );
  }

  if (!currentUser) {
    return (
      <ProfileLayout title="Edit Profile" description="Update your professional information">
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 text-center">
          <p className="text-body text-muted-foreground">Please sign in to edit your profile.</p>
          <Button onClick={() => navigate('/auth/login')}>Sign in</Button>
        </div>
      </ProfileLayout>
    );
  }

  return (
    <ProfileLayout 
      title="Edit Profile" 
      description="Update your professional information and preferences"
    >
      <div className="space-y-4">
        {/* Basic Information + Profile Picture */}
        <BasicInformationSection
          formData={{
            full_name: formData.full_name,
            title: formData.title,
            headline: formData.headline || '',
            email: formData.email,
            phone: formData.phone,
            location: formData.location,
            website: formData.website,
          }}
          onFieldChange={handleFieldChange}
          photoSlot={
            <ProfilePictureUpload
              currentImageUrl={formData.profile_picture_url}
              userName={formData.full_name}
              userId={currentUser?.id || ''}
              onImageChange={(url) => setFormData(prev => ({ ...prev, profile_picture_url: url }))}
            />
          }
        />

        {/* Professional Summary */}
        <Card className="border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 shadow-xs rounded-2xl">
          <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between gap-2 space-y-0">
            <div>
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">Professional Summary</CardTitle>
              <CardDescription className="text-xs text-muted-foreground">Tell potential employers about yourself</CardDescription>
            </div>
            <span className="text-[11px] text-muted-foreground font-mono shrink-0">
              {formData.about.length}/2600 characters
            </span>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <Textarea
              rows={2}
              maxLength={2600}
              value={formData.about}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, about: e.target.value }));
                e.currentTarget.style.height = 'auto';
                e.currentTarget.style.height = `${Math.max(64, e.currentTarget.scrollHeight)}px`;
              }}
              placeholder="Write a compelling summary of your professional background, key achievements, and career goals..."
              className="min-h-[64px] py-2 resize-none overflow-hidden text-xs sm:text-sm rounded-lg border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-1 focus-visible:ring-blue-500 shadow-xs leading-snug"
            />
          </CardContent>
        </Card>

        {/* Skills */}
        <SkillsSection
          skills={formData.skills}
          onSkillsChange={(skills) => setFormData(prev => ({ ...prev, skills }))}
        />

        {/* Professional Details */}
        <ProfessionalDetailsSection
          formData={{
            industry: formData.industry,
            experience_years: formData.experience_years,
            current_company: formData.current_company,
            work_experiences: formData.work_experiences,
          }}
          onFieldChange={handleFieldChange}
        />

        {/* Education (12th to PhD), Certifications, Awards & Languages */}
        <EducationCertificationsSection
          education={formData.education_history}
          certifications={formData.certifications}
          awards={formData.awards}
          languages={formData.languages}
          onEducationChange={(education_history) => setFormData(prev => ({ ...prev, education_history }))}
          onCertificationsChange={(certifications) => setFormData(prev => ({ ...prev, certifications }))}
          onAwardsChange={(awards) => setFormData(prev => ({ ...prev, awards }))}
          onLanguagesChange={(languages) => setFormData(prev => ({ ...prev, languages }))}
        />

        {/* Social Links */}
        <SocialLinksManager
          socialLinks={formData.social_links}
          onSocialLinksChange={(links) => setFormData(prev => ({ ...prev, social_links: links }))}
        />

        {/* Resume Upload (Last Section) */}
        <ResumeUploadSection
          resumeUrl={formData.resume_url}
          onResumeUpload={handleResumeUpload}
          uploading={uploading}
        />

        {/* Privacy & Visibility */}
        <ProfileVisibilitySettings
          visibility={formData.profile_visibility}
          allowSharing={formData.allow_profile_sharing}
          customUrl={formData.custom_profile_url}
          onVisibilityChange={(visibility) => setFormData(prev => ({ ...prev, profile_visibility: visibility }))}
          onSharingChange={(allow) => setFormData(prev => ({ ...prev, allow_profile_sharing: allow }))}
        />

        {/* Save Button */}
        <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between pt-2">
          <SessionStatusIndicator />
          <div className="flex justify-end gap-2.5">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate('/profile')}
              className="h-9 px-4 text-xs font-semibold rounded-lg border-slate-200 dark:border-slate-800"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              size="sm"
              disabled={authLoading || saveProfileMutation.isPending}
              className="h-9 px-5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white shadow-xs"
            >
              {saveProfileMutation.isPending ? (
                <>Saving...</>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5 mr-1.5" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </ProfileLayout>
  );
};

export default ProfileEdit;
