import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Copy, Share2, Sparkles, Award, Users } from 'lucide-react';
import { toast } from 'sonner';
import { GrowthFunnelTracker } from '@/lib/analytics/growthFunnelTracker';

interface ViralGrowthShareCardProps {
  userId?: string;
  userHandle?: string;
  atsScore?: number;
  context?: 'ats' | 'post_apply' | 'profile';
  dark?: boolean;
}

export const ViralGrowthShareCard: React.FC<ViralGrowthShareCardProps> = ({
  userId,
  userHandle,
  atsScore,
  context = 'ats',
  dark = false,
}) => {
  const [copiedType, setCopiedType] = useState<'passport' | 'referral' | null>(null);
  const [invitesSent, setInvitesSent] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('txc_referral_shares') || '0') || 0;
    } catch {
      return 0;
    }
  });

  const refCode = userId ? userId.slice(0, 8) : 'txc';
  const passportUrl = userHandle
    ? `https://talentxcel.in/u/${userHandle}`
    : `https://talentxcel.in/passport?ref=${refCode}`;
  const referralUrl = `https://talentxcel.in/tools/ats-checker?ref=${refCode}&utm_source=whatsapp&utm_medium=referral_boost`;

  const shareText = atsScore
    ? `I scored ${atsScore}/100 on the free TalentXcel ATS Resume Checker! Check your resume score & unlock verified job matches free: ${referralUrl}`
    : `Check your resume ATS score free & apply to verified jobs in 1 click on TalentXcel: ${referralUrl}`;

  const handleCopy = async (text: string, type: 'passport' | 'referral') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      toast.success(type === 'passport' ? 'Career Passport link copied! Add it to your resume & LinkedIn.' : 'Invite link copied!');
      GrowthFunnelTracker.track('share', { channel: `copy_${type}`, context });
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      toast.error('Could not copy link');
    }
  };

  const handleWhatsAppInvite = () => {
    const next = invitesSent + 1;
    setInvitesSent(next);
    try {
      localStorage.setItem('txc_referral_shares', String(next));
    } catch {
      // ignore
    }
    GrowthFunnelTracker.track('share', { channel: 'whatsapp_referral_boost', context, count: next });
  };

  const targetInvites = 2;
  const unlocked = invitesSent >= targetInvites;
  const progressPct = Math.min(100, Math.round((invitesSent / targetInvites) * 100));

  return (
    <Card
      className={
        dark
          ? 'w-full min-w-0 bg-slate-900/95 border border-emerald-500/30 text-white rounded-xl'
          : 'w-full min-w-0 bg-gradient-to-br from-emerald-50/80 via-white to-blue-50/70 border border-emerald-200/80 rounded-xl shadow-xs'
      }
    >
      <CardContent className="p-4 space-y-3 text-left">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div>
              <h4 className={`text-xs sm:text-sm font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
                {unlocked
                  ? 'Priority Recruiter & ATS Boost Unlocked!'
                  : 'Invite 2 Batchmates → Unlock Priority Recruiter Boost'}
              </h4>
              <p className={`text-[11px] ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
                {atsScore
                  ? `Share your ${atsScore}/100 ATS badge & Passport link on WhatsApp or your resume.`
                  : 'Share with 2 friends/college group to boost your profile in recruiter searches.'}
              </p>
            </div>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
              unlocked
                ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                : dark
                ? 'bg-slate-800 text-slate-200'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            {Math.min(invitesSent, targetInvites)}/{targetInvites} shared
          </span>
        </div>

        <div className={`w-full h-1.5 rounded-full overflow-hidden ${dark ? 'bg-slate-800' : 'bg-slate-200'}`}>
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
          <Button
            asChild
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold h-8"
          >
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppInvite}
            >
              <Share2 className="w-3.5 h-3.5 mr-1.5" />
              Invite on WhatsApp
            </a>
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleCopy(referralUrl, 'referral')}
            className={`text-xs font-semibold h-8 ${
              dark ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700' : 'bg-white'
            }`}
          >
            {copiedType === 'referral' ? (
              <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
            ) : (
              <Users className="w-3.5 h-3.5 mr-1.5" />
            )}
            {copiedType === 'referral' ? 'Invite Copied' : 'Copy Invite Link'}
          </Button>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => handleCopy(passportUrl, 'passport')}
            className={`text-xs font-semibold h-8 ${
              dark ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700' : 'bg-white'
            }`}
          >
            {copiedType === 'passport' ? (
              <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
            ) : (
              <Award className="w-3.5 h-3.5 mr-1.5" />
            )}
            {copiedType === 'passport' ? 'Passport Copied' : 'Copy Passport Link'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ViralGrowthShareCard;
