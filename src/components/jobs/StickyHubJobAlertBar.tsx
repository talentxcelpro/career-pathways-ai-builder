import React, { useState } from 'react';
import { Bell, Zap, CheckCircle2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface StickyHubJobAlertBarProps {
  roleName?: string;
  cityName?: string;
}

export const StickyHubJobAlertBar: React.FC<StickyHubJobAlertBarProps> = ({
  roleName = 'Tech & Corporate',
  cityName = 'India',
}) => {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  if (dismissed || subscribed) return null;

  const handleOneTapAlert = async () => {
    if (user) {
      setSubscribed(true);
      toast.success(`Instant ${roleName} in ${cityName} job alerts activated!`);
      return;
    }
    try {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.href },
      });
    } catch {
      toast.info('Sign in with Google to activate 1-tap instant job alerts.');
    }
  };

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-slate-900/95 backdrop-blur border-t border-slate-800 px-3 py-2.5 shadow-2xl">
      <div className="flex items-center justify-between gap-2 max-w-lg mx-auto">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-xs font-semibold text-white truncate">
            Get Instant {roleName} in {cityName} Job Alerts
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            size="sm"
            onClick={handleOneTapAlert}
            className="h-8 px-3 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold rounded-lg flex items-center gap-1"
          >
            <Zap className="w-3 h-3 fill-amber-300 text-amber-300" />
            1-Tap
          </Button>
          <button
            type="button"
            aria-label="Dismiss alert bar"
            onClick={() => setDismissed(true)}
            className="p-1 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
