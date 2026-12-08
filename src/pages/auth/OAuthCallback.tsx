
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { resolvePostAuthDestination } from '@/utils/intentRouting';
import { trackAuthSession, AuthMethod } from '@/lib/analytics/conversionTracker';
import { attributeStoredReferral } from '@/utils/referralTracker';

const OAuthCallback = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'processing' | 'success' | 'error' | 'retrying'>('processing');

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // ── Parse both search params and hash fragment ──────────────────────
        const requestUrl = new URL(window.location.href);

        // Supabase can put error in hash OR search params
        const hashParams   = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const errorCode    = requestUrl.searchParams.get('error')    || hashParams.get('error');
        const errorDesc    = requestUrl.searchParams.get('error_description') || hashParams.get('error_description');

        // ── Detect the GoTrue NULL column bug and auto-retry ─────────────
        const isNullBug = errorCode === 'server_error' &&
          (errorDesc?.includes('Scan error') || errorDesc?.includes('NULL') || errorDesc?.includes('converting NULL'));

        if (isNullBug) {
          console.warn('[OAuthCallback] GoTrue NULL column bug detected, auto-retrying LinkedIn OAuth…');
          setStatus('retrying');
          // Small delay so the user sees the retrying state, then re-initiate
          await new Promise(r => setTimeout(r, 800));
          const returnToParam = requestUrl.searchParams.get('returnTo');
          const retryCallback = returnToParam
            ? `${window.location.origin}/auth/callback?returnTo=${encodeURIComponent(returnToParam)}`
            : `${window.location.origin}/auth/callback`;
          const { error: retryError } = await supabase.auth.signInWithOAuth({
            provider: 'linkedin_oidc',
            options: {
              redirectTo: retryCallback,
              scopes: 'openid profile email',
            },
          });
          if (retryError) {
            setStatus('error');
            toast.error('LinkedIn sign in failed. Please try again.');
            setTimeout(() => window.location.replace('/auth/login'), 2500);
          }
          // browser will redirect to LinkedIn — nothing more to do
          return;
        }

        // ── Normal error (not the NULL bug) ──────────────────────────────
        if (errorCode) {
          console.error('[OAuthCallback] Auth error:', errorCode, errorDesc);
          setStatus('error');
          toast.error(errorDesc ? decodeURIComponent(errorDesc) : 'Sign in failed. Please try again.');
          setTimeout(() => window.location.replace('/auth/login'), 2500);
          return;
        }

        // ── PKCE code exchange ────────────────────────────────────────────
        const code = requestUrl.searchParams.get('code');
        if (code) {
          const { data: exchangeData, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
          if (!exchangeError && exchangeData?.session) {
            setStatus('success');
            toast.success('Signed in successfully!');

            // Trigger Welcome email for new OAuth user only if recently registered (within last 15 mins)
            const oAuthUser = exchangeData.session.user;
            if (oAuthUser) {
              const provider = (oAuthUser.app_metadata?.provider || '').toLowerCase();
              const method: AuthMethod = provider.includes('linkedin') ? 'linkedin' : provider.includes('google') ? 'google' : 'email';
              trackAuthSession(oAuthUser, method);
              attributeStoredReferral().catch(() => {});
            }
            if (oAuthUser?.email) {
              const isRecentRegistration = oAuthUser.created_at && (Date.now() - new Date(oAuthUser.created_at).getTime()) < 15 * 60 * 1000;
              const welcomeKey = 'txc_welcomed_' + oAuthUser.id;
              if (isRecentRegistration && !localStorage.getItem(welcomeKey)) {
                localStorage.setItem(welcomeKey, 'true');
                const fullName = oAuthUser.user_metadata?.full_name || oAuthUser.user_metadata?.name || oAuthUser.email.split('@')[0];
                fetch('/api/email/send', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    to: oAuthUser.email,
                    recipientName: fullName,
                    template: 'welcome',
                    priority: 1,
                    immediate: true,
                    idempotencyKey: 'welcome:' + oAuthUser.email.toLowerCase().trim(),
                    variables: {
                      first_name: fullName.split(' ')[0],
                      name: fullName,
                      email: oAuthUser.email
                    }
                  })
                }).catch(() => {});
              }
            }

            const dest = resolvePostAuthDestination({
              searchParams: requestUrl.searchParams,
              userMetadata: exchangeData.session.user?.user_metadata,
            });

            // Auto-claim any pending anonymous ATS scans in background (never block redirect)
            try {
              const pendingScanStr = sessionStorage.getItem('tx_pending_ats_scan');
              if (pendingScanStr) {
                const pendingScan = JSON.parse(pendingScanStr);
                if (pendingScan.scanId && pendingScan.sessionFingerprint) {
                  void Promise.resolve(
                    supabase.rpc('claim_ats_scan', {
                      p_scan_id: pendingScan.scanId,
                      p_session_fingerprint: pendingScan.sessionFingerprint
                    })
                  ).catch(() => {});
                }
              }
            } catch {}

            if (dest.startsWith('/')) {
              navigate(dest, { replace: true });
            } else {
              window.location.replace(dest);
            }
            return;
          }
          if (exchangeError) {
            console.error('[OAuthCallback] Code exchange error:', exchangeError);
          }
        }

        // ── Fallback: check existing session ─────────────────────────────
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          console.error('[OAuthCallback] getSession error:', error);
          setStatus('error');
          toast.error('Sign in failed. Please try again.');
          setTimeout(() => window.location.replace('/auth/login'), 2500);
          return;
        }

        if (data.session?.user) {
          setStatus('success');
          const fallbackUser = data.session.user;
          const provider = (fallbackUser.app_metadata?.provider || '').toLowerCase();
          const method: AuthMethod = provider.includes('linkedin') ? 'linkedin' : provider.includes('google') ? 'google' : 'email';
          trackAuthSession(fallbackUser, method);
          await attributeStoredReferral().catch(() => {});
          const dest = resolvePostAuthDestination({
            searchParams: requestUrl.searchParams,
            userMetadata: data.session.user.user_metadata,
          });
          window.location.replace(dest);
        } else {
          setStatus('error');
          toast.error('Sign in failed. Please try again.');
          setTimeout(() => window.location.replace('/auth/login'), 2500);
        }
      } catch (err) {
        console.error('[OAuthCallback] Unexpected error:', err);
        setStatus('error');
        toast.error('Sign in failed. Please try again.');
        setTimeout(() => navigate('/auth/login'), 2500);
      }
    };

    handleAuthCallback();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
      <div className="text-center max-w-md mx-auto p-8">
        {(status === 'processing' || status === 'retrying') && (
          <>
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-6"></div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              {status === 'retrying' ? 'Reconnecting…' : 'Signing you in...'}
            </h2>
            <p className="text-gray-600">
              {status === 'retrying' ? 'One moment, retrying your LinkedIn sign in' : 'Please wait while we complete your sign in'}
            </p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-green-800 mb-2">Welcome!</h2>
            <p className="text-gray-600">Redirecting to your network...</p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-red-800 mb-2">Sign In Failed</h2>
            <p className="text-gray-600">Redirecting to sign in page...</p>
          </>
        )}
      </div>
    </div>
  );
};

export default OAuthCallback;
