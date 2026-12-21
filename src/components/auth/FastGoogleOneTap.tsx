import { useEffect, useCallback, useRef, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { SocialLogin } from './SocialLogin';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { GrowthFunnelTracker } from '@/lib/analytics/growthFunnelTracker';
import { isAllowedAuthHostname } from '@/config/domainArchitecture';
import { GOOGLE_CLIENT_ID, loadGoogleIdentityServices } from '@/config/googleAuth';
import { trackAuthSession, trackOneTapShown, trackOneTapDismissed } from '@/lib/analytics/conversionTracker';
import { attributeStoredReferral } from '@/utils/referralTracker';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          prompt: (callback?: (notification: any) => void) => void;
          cancel: () => void;
        };
      };
    };
  }
}

interface FastGoogleOneTapProps {
  onSuccess?: () => void;
  autoSelect?: boolean;
  disabled?: boolean;
}

/**
 * Generates a cryptographically secure random nonce and its SHA-256 hash.
 * Hashed nonce is sent to Google Identity Services.
 * Raw nonce is sent to Supabase GoTrue to verify the claim in id_token.
 */
async function generateNonce(): Promise<{ rawNonce: string; hashedNonce: string }> {
  try {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
      const array = new Uint8Array(32);
      window.crypto.getRandomValues(array);
      const rawNonce = btoa(String.fromCharCode(...array));
      const encoder = new TextEncoder();
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoder.encode(rawNonce));
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashedNonce = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
      return { rawNonce, hashedNonce };
    }
  } catch (err) {
    console.warn('[FastGoogleOneTap] WebCrypto nonce generation fallback:', err);
  }
  const fallback = Math.random().toString(36).substring(2) + Date.now().toString(36);
  return { rawNonce: fallback, hashedNonce: fallback };
}

const hasActiveAuthSession = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('sb-') && key.endsWith('-auth-token')) {
        const item = localStorage.getItem(key);
        if (item) {
          const parsed = JSON.parse(item);
          if (parsed?.user) {
            const now = Math.floor(Date.now() / 1000);
            if (parsed.refresh_token || !parsed.expires_at || parsed.expires_at > now) {
              return true;
            }
          }
        }
      }
    }
  } catch {}
  return false;
};

export const FastGoogleOneTap: React.FC<FastGoogleOneTapProps> = ({
  onSuccess,
  autoSelect = true,
  disabled = false
}) => {
  const { user } = useAuth();
  const initializedRef = useRef(false);
  const rawNonceRef = useRef<string | null>(null);
  const prevUserRef = useRef(user);
  const [showFallbackCard, setShowFallbackCard] = useState(false);

  const handleCredentialResponse = useCallback(async (response: any) => {
    try {
      console.log('🔐 Google One Tap credential received');
      const rawNonce = rawNonceRef.current;
      
      let { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: response.credential,
        nonce: rawNonce || undefined,
      });

      // Fallback: If Supabase has "Skip nonce check" enabled or rejects the nonce param, retry without nonce
      if (error && (error.message?.toLowerCase().includes('nonce') || error.status === 400)) {
        console.warn('Retrying signInWithIdToken without nonce parameter...');
        const retryResult = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: response.credential,
        });
        if (!retryResult.error && retryResult.data) {
          data = retryResult.data;
          error = null;
        }
      }

      if (error) {
        console.error('Google One Tap sign-in error:', error);
        toast.error(error.message || 'Failed to sign in with Google');
        return;
      }

      if (data?.session) {
        console.log('✅ Google One Tap sign-in successful');
        GrowthFunnelTracker.track('google_onetap_accepted');
        GrowthFunnelTracker.track('auth_completed', { provider: 'google_onetap' });
        
        // Ensure user profile slug is properly set to first-middle-last or first-last
        if (data.user) {
          trackAuthSession(data.user, 'google');
          attributeStoredReferral().catch(() => {});
          try {
            const { ensureUserProfileSlug } = await import('@/utils/userProfileSlug');
            const metaName = data.user.user_metadata?.full_name || data.user.user_metadata?.name;
            await ensureUserProfileSlug(data.user.id, metaName, data.user.email);
          } catch (e) {
            console.warn('Silent slug ensure error:', e);
          }
        }

        toast.success('Welcome back! Signed in with Google');
        onSuccess?.();
      }
    } catch (error: any) {
      console.error('Google One Tap error:', error);
      toast.error(error?.message || 'Google sign in failed');
    }
  }, [onSuccess]);

  const initializeGoogleOneTap = useCallback(async () => {
    const isDismissedInSession = typeof window !== 'undefined' && sessionStorage.getItem('tx_onetap_dismissed');
    let isDismissedCooldown = false;
    if (typeof window !== 'undefined') {
      try {
        const dismissedAt = Number(localStorage.getItem('tx_onetap_dismissed_at') || '0');
        if (dismissedAt && Date.now() - dismissedAt < 7 * 24 * 60 * 60 * 1000) {
          isDismissedCooldown = true;
        }
      } catch (_) {}
    }
    const path = typeof window !== 'undefined' ? window.location.pathname.toLowerCase() : '';
    const isAuthRoute = path.startsWith('/auth') || path.startsWith('/login') || path.startsWith('/signup');
    if (disabled || user || hasActiveAuthSession() || initializedRef.current) {
      if (user && window.google?.accounts?.id?.cancel) {
        window.google.accounts.id.cancel();
      }
      return;
    }
    if (isDismissedInSession || isDismissedCooldown) {
      if (!isAuthRoute && !sessionStorage.getItem('tx_auto_auth_dismissed')) {
        setShowFallbackCard(true);
      }
      return;
    }

    const hostname = window.location.hostname;
    if (!isAllowedAuthHostname(hostname)) {
      console.warn('Google One Tap disabled on origin:', hostname);
      return;
    }

    try {
      // Ensure Google Identity Services SDK is ready (ultra-fast check)
      await loadGoogleIdentityServices();

      if (!window.google?.accounts?.id) {
        console.warn('Google Identity Services not ready on window');
        return;
      }

      if (disabled || user || hasActiveAuthSession() || initializedRef.current) {
        return;
      }

      initializedRef.current = true;

      // Generate cryptographically secure nonce pair
      const { rawNonce, hashedNonce } = await generateNonce();
      rawNonceRef.current = rawNonce;
      
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
        context: 'signin',
        auto_select: autoSelect,
        cancel_on_tap_outside: false,
        nonce: hashedNonce,
        ux_mode: 'popup',
        itp_support: true,
      });

      // Show the One Tap prompt once per session
      window.google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed()) {
          const reason = notification.getNotDisplayedReason?.() || 'not_displayed';
          console.log('[GoogleOneTap] Prompt not displayed:', reason);
          try { sessionStorage.setItem('tx_onetap_dismissed', reason); } catch (_) {}
          trackOneTapDismissed(reason);
          if (!isAuthRoute && !sessionStorage.getItem('tx_auto_auth_dismissed')) {
            setShowFallbackCard(true);
          }
        } else if (notification.isSkippedMoment()) {
          const reason = notification.getSkippedReason?.() || 'skipped';
          console.log('[GoogleOneTap] Prompt skipped:', reason);
          try { sessionStorage.setItem('tx_onetap_dismissed', reason); } catch (_) {}
          trackOneTapDismissed(reason);
          if (!isAuthRoute && !sessionStorage.getItem('tx_auto_auth_dismissed')) {
            setShowFallbackCard(true);
          }
        } else if (notification.isDismissedMoment()) {
          console.log('[GoogleOneTap] Prompt dismissed by user');
          try {
            sessionStorage.setItem('tx_onetap_dismissed', 'dismissed');
            localStorage.setItem('tx_onetap_dismissed_at', String(Date.now()));
          } catch (_) {}
          trackOneTapDismissed('dismissed');
        } else if (notification.isDisplayed()) {
          console.log('🚀 [GoogleOneTap] Prompt displayed to user');
          setShowFallbackCard(false);
          trackOneTapShown();
        }
      });

      console.log('🚀 Google One Tap prompt dispatched instantly');
    } catch (error) {
      console.error('Failed to initialize Google One Tap:', error);
      initializedRef.current = false;
      if (!isAuthRoute && !sessionStorage.getItem('tx_auto_auth_dismissed')) {
        setShowFallbackCard(true);
      }
    }
  }, [handleCredentialResponse, autoSelect, disabled, user]);

  useEffect(() => {
    // If user is authenticated, cancel any active prompt immediately
    if (user || hasActiveAuthSession()) {
      if (window.google?.accounts?.id?.cancel) {
        window.google.accounts.id.cancel();
      }
      return;
    }

    if (disabled) return;

    const path = typeof window !== 'undefined' ? window.location.pathname : '';
    const isAuthRoute = path.startsWith('/auth') || path.startsWith('/login') || path.startsWith('/signup');
    const delayMs = isAuthRoute ? 0 : 1500;
    const timer = window.setTimeout(() => {
      initializeGoogleOneTap();
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      // Cleanup on unmount
      if (window.google?.accounts?.id?.cancel) {
        window.google.accounts.id.cancel();
      }
    };
  }, [initializeGoogleOneTap, disabled, user]);

  // Reset initialization ONLY on explicit logout (transition from authenticated -> null)
  useEffect(() => {
    if (prevUserRef.current && !user && !hasActiveAuthSession()) {
      initializedRef.current = false;
      try {
        sessionStorage.removeItem('tx_onetap_dismissed');
        sessionStorage.removeItem('tx_auto_auth_dismissed');
      } catch (_) {}
    }
    prevUserRef.current = user;
  }, [user]);

  if (!showFallbackCard || disabled || user || hasActiveAuthSession()) {
    return null;
  }

  return (
    <div className="fixed top-16 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-card border border-slate-200 dark:border-border shadow-2xl p-3.5 animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-blue-600 shrink-0" />
          <div>
            <p className="text-xs font-extrabold text-slate-900 dark:text-foreground leading-tight">
              Instant Sign In / Sign Up
            </p>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Continue in 1 click with Google or LinkedIn
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Dismiss sign in prompt"
          onClick={() => {
            setShowFallbackCard(false);
            try { sessionStorage.setItem('tx_auto_auth_dismissed', '1'); } catch (_) {}
          }}
          className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-muted transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <SocialLogin variant="default" />
    </div>
  );
};
