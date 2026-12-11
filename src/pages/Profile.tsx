
import React, { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import ProfileLayout from '@/components/profile/ProfileLayout';
import { ProfileCompletionBanner } from '@/components/profile/ProfileCompletionBanner';
import { ProfileShareDialog } from '@/components/profile/ProfileShareDialog';
import { PortfolioManager } from '@/components/profile/PortfolioManager';
import { FollowedCompanies } from '@/components/profile/FollowedCompanies';
import { ProfileViewers } from '@/components/profile/ProfileViewers';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Share2, Eye, Download, ExternalLink, Camera, Loader2 } from 'lucide-react';
import { useFileUpload } from '@/hooks/useFileUpload';
import { toast } from 'sonner';
import { incrementProfileView } from '@/utils/profileHelpers';
import { useState } from 'react';
import ProBadge from '@/components/network/ProBadge';
import { useAuth } from '@/contexts/AuthContext';
import { SessionStatusIndicator } from '@/components/auth/SessionStatusIndicator';
import { ListenButton } from '@/components/voice/ListenButton';
import { getResumeSignedUrl } from '@/lib/storage/resumeSignedUrl';
import { useAccurateProfileStats } from '@/hooks/useAccurateProfileStats';
import { resolveCoverBannerUrl } from '@/utils/profileMedia';

const Profile = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [isAdjustingCover, setIsAdjustingCover] = useState(false);
  const [coverPosX, setCoverPosX] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('txc_cover_pos_x'));
      if (!Number.isNaN(saved) && saved >= 0 && saved <= 100) return saved;
    } catch (_) {}
    return 50;
  });
  const [coverPosY, setCoverPosY] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('txc_cover_pos_y'));
      if (!Number.isNaN(saved) && saved >= 0 && saved <= 100) return saved;
    } catch (_) {}
    return 50;
  });
  const [coverFit, setCoverFit] = useState<'cover' | 'contain'>(() => {
    try {
      return localStorage.getItem('txc_cover_fit') === 'contain' ? 'contain' : 'cover';
    } catch (_) {}
    return 'cover';
  });
  const dragStartRef = React.useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);

  const handleCoverPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isAdjustingCover) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY, startX: coverPosX, startY: coverPosY };
  };

  const handleCoverPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isAdjustingCover || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setCoverPosX(Math.max(0, Math.min(100, Math.round(dragStartRef.current.startX - dx * 0.5))));
    setCoverPosY(Math.max(0, Math.min(100, Math.round(dragStartRef.current.startY - dy * 0.5))));
  };

  const handleCoverPointerUp = () => {
    if (!dragStartRef.current) return;
    dragStartRef.current = null;
    try {
      localStorage.setItem('txc_cover_pos_x', String(coverPosX));
      localStorage.setItem('txc_cover_pos_y', String(coverPosY));
    } catch (_) {}
  };
  const { user: currentUser, loading: authLoading } = useAuth();
  const { data: stats } = useAccurateProfileStats(currentUser?.id);
  const { uploadFile } = useFileUpload({ bucket: 'avatars', maxSize: 5 * 1024 * 1024, allowedTypes: ['image/*'] });

  const handleCoverUpload = async (file: File) => {
    if (!currentUser?.id) return;
    setUploadingCover(true);
    try {
      const url = await uploadFile(file);
      const { error: upErr } = await supabase
        .from('profiles')
        .update({ cover_image_url: url })
        .eq('id', currentUser.id);
      if (upErr) throw upErr;
      queryClient.invalidateQueries({ queryKey: ['profile', currentUser.id] });
      queryClient.invalidateQueries({ queryKey: ['live-user-profile-card', currentUser.id] });
      toast.success('Cover image updated!');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to upload cover image');
    } finally {
      setUploadingCover(false);
    }
  };

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['profile', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching profile:', error);
        return null;
      }
      
      return data;
    },
    enabled: !authLoading && !!currentUser?.id
  });

  // Track profile view (for analytics)
  useEffect(() => {
    if (currentUser?.id && profile) {
      incrementProfileView(currentUser.id);
    }
  }, [currentUser?.id, profile]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate('/auth/login');
    }
  }, [authLoading, currentUser, navigate]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading profile</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null; // Will redirect to login
  }

  const publicSlug = (profile as any)?.slug || (profile as any)?.username || profile?.custom_profile_url;
  const profileUrl = publicSlug
    ? `${window.location.origin}/u/${publicSlug}`
    : `${window.location.origin}/profile/${currentUser.id}`;

  const socialPlatforms = {
    linkedin: 'LinkedIn',
    github: 'GitHub', 
    twitter: 'Twitter',
    website: 'Website'
  };

  return (
    <ProfileLayout title="Profile" description="View and manage your professional profile">
      <div className="w-full space-y-4">
        {/* Compact Profile Completion Strip */}
        <ProfileCompletionBanner profile={profile} />
        
        {/* Profile Header */}
        <div className="bg-white dark:bg-card rounded-2xl shadow-xs border border-slate-200/80 dark:border-slate-800/80 overflow-hidden mb-4">
          {/* Cover Banner matching Network Home */}
          <div
            onPointerDown={handleCoverPointerDown}
            onPointerMove={handleCoverPointerMove}
            onPointerUp={handleCoverPointerUp}
            onPointerCancel={handleCoverPointerUp}
            className={`relative w-full h-32 sm:h-40 bg-gradient-to-r from-[#0d1b2a] via-[#1b263b] to-[#0d1b2a] overflow-hidden select-none ${
              isAdjustingCover ? 'cursor-ns-resize ring-2 ring-blue-500 ring-inset' : ''
            }`}
          >
            {resolveCoverBannerUrl(profile) ? (
              <img
                src={resolveCoverBannerUrl(profile)}
                alt="Profile cover banner"
                draggable={false}
                style={{ objectPosition: `${coverPosX}% ${coverPosY}%` }}
                className={`w-full h-full pointer-events-none ${
                  coverFit === 'contain' ? 'object-contain bg-slate-900' : 'object-cover'
                }`}
              />
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-cyan-600/30 via-teal-700/20 to-slate-950" />
            )}
            {isAdjustingCover && (
              <div className="absolute inset-0 bg-black/25 flex items-center justify-center pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-black/70 text-white text-xs font-semibold">
                  Drag to reposition ({coverPosX}%, {coverPosY}%)
                </span>
              </div>
            )}
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
              {resolveCoverBannerUrl(profile) && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const next = coverFit === 'cover' ? 'contain' : 'cover';
                      setCoverFit(next);
                      try { localStorage.setItem('txc_cover_fit', next); } catch (_) {}
                      toast.success(next === 'contain' ? 'Showing full cover image' : 'Filling cover frame');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 hover:bg-black/75 text-white text-[11px] font-semibold backdrop-blur-md transition-colors shadow-sm"
                    title={coverFit === 'contain' ? 'Fill cover frame' : 'Show full cover image without cropping'}
                  >
                    {coverFit === 'contain' ? 'Fill Frame' : 'Fit All'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isAdjustingCover) {
                        try {
                          localStorage.setItem('txc_cover_pos_x', String(coverPosX));
                          localStorage.setItem('txc_cover_pos_y', String(coverPosY));
                        } catch (_) {}
                        toast.success('Cover position saved!');
                      }
                      setIsAdjustingCover((prev) => !prev);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-white text-[11px] font-semibold backdrop-blur-md transition-colors shadow-sm ${
                      isAdjustingCover ? 'bg-blue-600 hover:bg-blue-500' : 'bg-black/55 hover:bg-black/75'
                    }`}
                    title="Drag to adjust cover image position"
                  >
                    {isAdjustingCover ? 'Save Position' : 'Adjust Cover'}
                  </button>
                </>
              )}
              <label
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 hover:bg-black/75 text-white text-[11px] font-semibold cursor-pointer backdrop-blur-md transition-colors shadow-sm"
                title="Update cover banner"
              >
                {uploadingCover ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
                <span>{uploadingCover ? 'Uploading...' : 'Change Cover'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingCover}
                  onChange={(e) => e.target.files?.[0] && handleCoverUpload(e.target.files[0])}
                />
              </label>
            </div>
          </div>
          <div className="p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div className="flex items-center space-x-4">
              <div className="relative">
                {profile?.profile_picture_url ? (
                  <img
                    src={profile.profile_picture_url}
                    alt={profile.full_name || 'Profile'}
                    className="w-20 h-20 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
                    {profile?.full_name 
                      ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase()
                      : currentUser.email?.[0]?.toUpperCase() || 'U'
                    }
                  </div>
                )}
                {profile?.pro_status && (
                  <div className="absolute -bottom-1 -right-1">
                    <ProBadge 
                      plan={profile.pro_status === 'starter' ? 'Starter' : 
                            profile.pro_status === 'business' ? 'Business' : 
                            profile.pro_status === 'elite' ? 'Elite' : 'Starter'} 
                      size="sm" 
                    />
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {profile?.full_name || currentUser.email || 'Your Profile'}
                  </h1>
                  {profile?.pro_status && (
                    <ProBadge 
                      plan={profile.pro_status === 'starter' ? 'Starter' : 
                            profile.pro_status === 'business' ? 'Business' : 
                            profile.pro_status === 'elite' ? 'Elite' : 'Starter'} 
                      size="sm" 
                    />
                  )}
                </div>
                {profile?.title && (
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{profile.title}</p>
                )}
                {profile?.location && (
                  <p className="text-xs text-muted-foreground">{profile.location}</p>
                )}
                
                 {/* Profile Stats */}
                 <div className="flex items-center space-x-3 mt-2">
                   <ProfileViewers 
                     profileUserId={currentUser.id} 
                     viewsCount={stats?.profileViews ?? profile?.profile_views_count ?? 0} 
                   />
                  <Badge variant="outline" className="capitalize text-[11px]">
                    {profile?.profile_visibility || 'public'} profile
                  </Badge>
                </div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-col items-end gap-2">
              <SessionStatusIndicator />
              <div className="flex space-x-2">
                <Button variant="outline" onClick={() => navigate('/profile/edit')}>
                  Edit Profile
                </Button>
                <Button variant="outline" onClick={() => setShowShareDialog(true)}>
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
                {profile?.resume_url && (
                  <Button
                    variant="outline"
                    onClick={async () => {
                      const signed = await getResumeSignedUrl(supabase, profile.resume_url, 300);
                      if (signed) window.open(signed, '_blank', 'noopener,noreferrer');
                    }}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Resume
                  </Button>
                )}
              </div>
            </div>
          </div>
          
          {/* About Section */}
          {profile?.about && (
            <div className="mb-5">
              <div className="mb-1.5 flex items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">About</h2>
                <ListenButton text={profile.about} source={`${profile?.full_name || 'Profile'} · About`} />
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">{profile.about}</p>
            </div>
          )}
          
          {/* Skills */}
          {profile?.skills && profile.skills.length > 0 && (
            <div className="mb-5">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Skills</h2>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.map((skill, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="px-2.5 py-0.5 text-xs font-medium"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          
          {/* Contact & Social Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            {profile?.email && (
              <div>
                <span className="font-medium">Email:</span> {profile.email}
              </div>
            )}
            {profile?.phone && (
              <div>
                <span className="font-medium">Phone:</span> {profile.phone}
              </div>
            )}
            {profile?.current_company && (
              <div>
                <span className="font-medium">Company:</span> {profile.current_company}
              </div>
            )}
            {profile?.industry && (
              <div>
                <span className="font-medium">Industry:</span> {profile.industry}
              </div>
            )}
            {(profile?.experience_years ?? 0) > 0 && (
              <div>
                <span className="font-medium">Experience:</span> {profile.experience_years} years
              </div>
            )}
            {profile?.website && (
              <div>
                <span className="font-medium">Website:</span>
                <a 
                  href={profile.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 ml-1"
                >
                  {profile.website} <ExternalLink className="h-3 w-3 inline" />
                </a>
              </div>
            )}
          </div>

          {/* Social Links */}
          {profile?.social_links && Object.keys(profile.social_links).length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Connect with me</h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(profile.social_links).map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full text-xs font-medium transition-colors"
                  >
                    {socialPlatforms[platform as keyof typeof socialPlatforms] || platform}
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Public Profile Link */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Public Profile</h3>
                <p className="text-xs text-muted-foreground">Share your profile with others</p>
              </div>
              <div className="flex items-center space-x-2">
                <code className="text-xs bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg truncate max-w-xs sm:max-w-sm">
                  {profileUrl}
                </code>
                <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => setShowShareDialog(true)}>
                  <Share2 className="h-3.5 w-3.5 mr-1" />
                  Share
                </Button>
              </div>
            </div>
          </div>

          {/* Empty State */}
          {!profile && (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">Complete your profile to get started</p>
              <Button onClick={() => navigate('/profile/edit')}>
                Set Up Profile
              </Button>
            </div>
          )}
          </div>
        </div>

        {/* Portfolio Section */}
        {currentUser?.id && (
          <PortfolioManager userId={currentUser.id} />
        )}

        {/* Followed Companies Section */}
        {currentUser?.id && (
          <div className="mb-6">
            <FollowedCompanies userId={currentUser.id} />
          </div>
        )}

        {/* Share Dialog */}
        <ProfileShareDialog
          isOpen={showShareDialog}
          onClose={() => setShowShareDialog(false)}
          profileUrl={profileUrl}
          userName={profile?.full_name || 'User'}
        />
      </div>
    </ProfileLayout>
  );
};

export default Profile;
