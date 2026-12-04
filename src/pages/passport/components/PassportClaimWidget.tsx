import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trackFunnelEvent } from '@/services/telemetry/funnelTracker';
import { toast } from 'sonner';

interface PassportClaimWidgetProps {
  className?: string;
  variant?: 'card' | 'inline';
}

export const PassportClaimWidget: React.FC<PassportClaimWidgetProps> = ({ 
  className = '',
  variant = 'card'
}) => {
  const [handle, setHandle] = useState('');
  const navigate = useNavigate();

  const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cleanHandle) {
      toast.error('Please enter a handle name (e.g. john-doe)');
      return;
    }
    trackFunnelEvent('passport_claimed', { requested_handle: cleanHandle, source: 'claim_widget' });
    navigate(`/passport?claim=${encodeURIComponent(cleanHandle)}`);
  };

  if (variant === 'inline') {
    return (
      <form onSubmit={handleSubmit} className={`flex flex-col sm:flex-row items-center gap-2 p-1.5 rounded-2xl bg-card border border-border shadow-xs ${className}`}>
        <div className="relative flex-1 w-full">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono select-none">
            talentxcel.in/u/
          </span>
          <input
            type="text"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="yourname"
            className="w-full pl-36 pr-4 py-2 rounded-xl bg-background border border-transparent text-foreground text-xs font-mono focus:border-primary focus:outline-none transition-colors"
          />
        </div>
        <Button 
          type="submit" 
          size="sm"
          className="w-full sm:w-auto px-4 py-2 text-xs font-medium rounded-xl whitespace-nowrap"
        >
          Claim Handle &rarr;
        </Button>
      </form>
    );
  }

  return (
    <div className={`rounded-2xl bg-card border border-border p-6 sm:p-8 text-center space-y-4 shadow-xs ${className}`}>
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-muted border border-border text-muted-foreground text-xs font-medium">
        <ShieldCheck className="w-3.5 h-3.5 text-primary" />
        Zero cost · Verified professional identity
      </div>

      <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
        Claim your verified Career Passport handle
      </h3>

      <p className="text-muted-foreground text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
        Establish your verified career identity (<code className="text-primary font-mono">talentxcel.in/u/yourname</code>). 
        Showcase verified ATS scores, collect colleague endorsements, and receive direct recruiter inquiries.
      </p>

      <form onSubmit={handleSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row items-center gap-2 pt-2">
        <div className="relative flex-1 w-full">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-mono select-none">
            talentxcel.in/u/
          </span>
          <input
            type="text"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="yourname"
            className="w-full pl-36 pr-4 py-2.5 rounded-xl bg-background border border-border text-foreground text-xs font-mono focus:border-primary focus:outline-none transition-colors"
          />
        </div>
        <Button 
          type="submit" 
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap"
        >
          Claim Free &rarr;
        </Button>
      </form>

      <div className="flex items-center justify-center gap-4 text-[11px] text-slate-400 font-medium pt-1">
        <span className="flex items-center gap-1">
          <Check className="w-3 h-3 text-emerald-400" /> Instant Setup
        </span>
        <span>•</span>
        <span>Includes ATS Badge</span>
        <span>•</span>
        <span>Peer Endorsements Enabled</span>
      </div>
    </div>
  );
};

export default PassportClaimWidget;
